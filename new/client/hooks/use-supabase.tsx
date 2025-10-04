import { createContext, useContext, ReactNode } from 'react'
import { db } from '../lib/supabase'

interface SupabaseContextType {
  loading: boolean
}

const SupabaseContext = createContext<SupabaseContextType | undefined>(undefined)

export function SupabaseProvider({ children }: { children: ReactNode }) {
  const value = {
    loading: false
  }

  return (
    <SupabaseContext.Provider value={value}>
      {children}
    </SupabaseContext.Provider>
  )
}

export function useSupabase() {
  const context = useContext(SupabaseContext)
  if (context === undefined) {
    throw new Error('useSupabase must be used within a SupabaseProvider')
  }
  return context
}

// Additional hook for database operations
export function useDatabase() {
  return {
    // Query helpers
    from: db.from,
    subscribe: db.subscribe,
    
    // Common database operations
    insert: async (table: string, data: any) => {
      return await db.from(table).insert(data)
    },
    
    update: async (table: string, data: any, filter: any) => {
      return await db.from(table).update(data).match(filter)
    },
    
    delete: async (table: string, filter: any) => {
      return await db.from(table).delete().match(filter)
    },
    
    select: async (table: string, columns = '*', filter?: any) => {
      let query = db.from(table).select(columns)
      if (filter) {
        query = query.match(filter)
      }
      return await query
    }
  }
}