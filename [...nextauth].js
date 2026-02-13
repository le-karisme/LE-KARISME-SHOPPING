import NextAuth from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { supabaseAdmin } from '../../../lib/supabaseClient'
import bcrypt from 'bcryptjs'

export default NextAuth({
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'text' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        const { data, error } = await supabaseAdmin
          .from('admins')
          .select('*')
          .eq('email', credentials.email)
          .limit(1)
          .single()

        if (error || !data) return null

        const valid = bcrypt.compareSync(credentials.password, data.password)
        if (!valid) return null

        return { id: data.id, name: data.name, email: data.email }
      }
    })
  ],
  session: { strategy: 'jwt' },
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.user = user
      return token
    },
    async session({ session, token }) {
      session.user = token.user
      return session
    }
  },
  secret: process.env.NEXTAUTH_SECRET
})
