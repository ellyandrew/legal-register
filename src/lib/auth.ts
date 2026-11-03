import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { logActivity } from "./logger"
import { EntityType, EventAction } from "@/lib/constants/activity"

// import { authenticateWithAD } from "@/lib/ad"

// local login

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: {},
        password: {}
      },

      async authorize(credentials) {
        try {

          if (!credentials?.email || !credentials?.password) {
            throw new Error("Missing credentials")
          }

          const user = await prisma.user_tbl.findUnique({
            where: { email: credentials.email },
            include: {
              user_roles: {
                include: {
                  role: {
                    include: {
                      rolePermissions: {
                        include: {
                          permission: true
                        }
                      }
                    }
                  }
                }
              }
            }
          })

          // if (!user) throw new Error("User not found")
          // if (!user.isActive) throw new Error("User inactive")

          if (!user) return null
          if (!user.isActive) return null

          const isValid = await bcrypt.compare(
            credentials.password,
            user.password || ""
          )

          // if (!isValid) throw new Error("Invalid password")
          if (!isValid) return null

          // Extract roles
          const roles = user.user_roles.map(ur => ur.role.name)

          // Extract permissions (flatten + unique)
          const permissions = [
            ...new Set(
              user.user_roles.flatMap(ur =>
                ur.role.rolePermissions.map(rp => rp.permission.key)
              )
            )
          ]

          return {
            id: user.user_id.toString(),
            name: user.full_name,
            email: user.email,
            username: user.username,
            roles,
            permissions,
            passwordSync: user.passwordSync
          }
        } catch (err) {
          console.error("AUTHORIZE CRASH:", err)
          return null
        }
      }
    })
  ],

  session: {
    strategy: "jwt"
  },

  callbacks: {
    async signIn({ user }) {
      try {
        await logActivity({
          userId: BigInt(user.id),
          action: EventAction.LOGIN,
          entity: EntityType.USER,
          description: "logged in successfully",
        });
      } catch (err) {
        console.error("Login logging failed", err);
      }
      return true; // allow login
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.roles = (user as any).roles
        token.permissions = (user as any).permissions
        token.username = (user as any).username
        token.passwordSync = (user as any).passwordSync
      }
      return token
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.roles = token.roles as string[]
        session.user.permissions = token.permissions as string[]
        session.user.username = token.username as string
        session.user.passwordSync = token.passwordSync as boolean
      }
      return session
    }
  },

  pages: {
    signIn: "/login"
  },

  secret: process.env.NEXTAUTH_SECRET
}

// AD auth
// export const authOptions: NextAuthOptions = {
//   providers: [
//     CredentialsProvider({
//       name: "Credentials",
//       credentials: {
//         email: { label: "Email", type: "text" },
//         password: { label: "Password", type: "password" }
//       },

//       async authorize(credentials) {
//         try {
//           if (!credentials?.email || !credentials?.password) {
//             return null
//           }

//           const username = credentials.email.includes("@")
//             ? credentials.email.split("@")[0]
//             : credentials.email

//           const adAuth = await authenticateWithAD(
//             username,
//             credentials.password
//           )

//           if (!adAuth.success || !adAuth.user) {
//             return null
//           }

//           const email =
//             adAuth.user.email || `${adAuth.user.username}@kws.go.ke`

//           // upsert user
//           const user = await prisma.user_tbl.upsert({
//             where: { username: adAuth.user.username },
//             update: {
//               full_name: adAuth.user.full_name,
//               email,
//               lastSyncedAt: new Date(),
//               passwordSync: false
//             },
//             create: {
//               username: adAuth.user.username,
//               email,
//               full_name: adAuth.user.full_name,
//               password: "",
//               passwordSync: false,
//               isActive: true
//             },
//             include: {
//               user_roles: {
//                 include: {
//                   role: {
//                     include: {
//                       rolePermissions: {
//                         include: { permission: true }
//                       }
//                     }
//                   }
//                 }
//               }
//             }
//           })

//           // get user role
//           if (user.user_roles.length === 0) {
//             const staffRole = await prisma.roles.findFirst({
//               where: { name: "STAFF" }
//             })

//             if (!staffRole) {
//               throw new Error("STAFF role not found in DB")
//             }

//             await prisma.user_roles.create({
//               data: {
//                 user_id: user.user_id,
//                 role_id: staffRole.role_id
//               }
//             })

//             // re-fetch roles to ensure session has correct data
//             user.user_roles = await prisma.user_roles.findMany({
//               where: { user_id: user.user_id },
//               include: {
//                 role: {
//                   include: {
//                     rolePermissions: {
//                       include: { permission: true }
//                     }
//                   }
//                 }
//               }
//             })
//           }

//           if (!user.isActive) return null

//           // roles
//           const roles = user.user_roles.map(ur => ur.role.name)

//           const permissions = [
//             ...new Set(
//               user.user_roles.flatMap(ur =>
//                 ur.role.rolePermissions.map(rp => rp.permission.key)
//               )
//             )
//           ]

//           return {
//             id: user.user_id.toString(),
//             name: user.full_name,
//             email: user.email,
//             username: user.username,
//             roles,
//             permissions,
//             passwordSync: false
//           }
//         } catch (err) {
//           console.error("AUTHORIZE CRASH:", err)
//           return null
//         }
//       }
//     })
//   ],

//   session: { strategy: "jwt" },

//   callbacks: {
//     async jwt({ token, user }) {
//       if (user) {
//         token.id = user.id
//         token.roles = (user as any).roles
//         token.permissions = (user as any).permissions
//         token.username = (user as any).username
//       }
//       return token
//     },

//     async session({ session, token }) {
//       if (session.user) {
//         session.user.id = token.id as string
//         session.user.roles = token.roles as string[]
//         session.user.permissions = token.permissions as string[]
//         session.user.username = token.username as string
//       }
//       return session
//     }
//   },

//   pages: {
//     signIn: "/login"
//   },

//   secret: process.env.NEXTAUTH_SECRET
// }