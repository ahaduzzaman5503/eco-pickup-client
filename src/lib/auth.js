import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient, ObjectId } from "mongodb";
import { APIError, createAuthMiddleware } from "better-auth/api";

const globalForMongo = globalThis;

if (!globalForMongo._ecoPickupMongoClient) {
  globalForMongo._ecoPickupMongoClient = new MongoClient(
    process.env.MONGODB_URI
  );
}

const client = globalForMongo._ecoPickupMongoClient;
const db = client.db(process.env.MONGODB_DB || "ecopickup");
const isHttps = (process.env.BETTER_AUTH_URL || "").startsWith("https://");

export const authDb = db;

export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db, { client }),

  advanced: {
    useSecureCookies: isHttps,
    defaultCookieAttributes: {
      httpOnly: true,
      secure: isHttps,
      sameSite: "lax",
      path: "/",
    },

    account: {
      accountLinking: {
        enabled: true,
        requireLocalEmailVerified: false,
        trustedProviders: ["google"],
      },
    },
  },

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  },

  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: true,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
      active: {
        type: "boolean",
        required: false,
        defaultValue: true,
        input: false,
      },
      image: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },

  disabledPaths: ["/update-user"],

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          return {
            data: {
              ...user,
              role: "customer",
              active: true,
            },
          };
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          if (!ObjectId.isValid(session.userId)) return;

          const user = await db
            .collection("user")
            .findOne({ _id: new ObjectId(session.userId) });

          if (user?.active === false) {
            throw new APIError("FORBIDDEN", {
              message: "Your account is inactive. Please contact support.",
            });
          }
        },
      },
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;

      const password = ctx.body?.password;
      if (typeof password !== "string" || password.length < 8) {
        throw new APIError("BAD_REQUEST", {
          message: "Password must be at least 8 characters",
        });
      }
      if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
        throw new APIError("BAD_REQUEST", {
          message: "Password must contain uppercase and lowercase letters",
        });
      }
      if (!/[0-9]/.test(password)) {
        throw new APIError("BAD_REQUEST", {
          message: "Password must contain at least one number",
        });
      }
    }),
  },

  plugins: [jwt(), nextCookies()],
});
