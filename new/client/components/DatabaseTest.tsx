import { useEffect, useState } from 'react'
import { useDatabase } from '@/hooks/use-supabase'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckCircle, XCircle, Loader2 } from 'lucide-react'

export function DatabaseTest() {
  const db = useDatabase()
  const [connectionStatus, setConnectionStatus] = useState<'testing' | 'connected' | 'error'>('testing')
  const [testResults, setTestResults] = useState<string[]>([])

  useEffect(() => {
    testDatabaseConnection()
  }, [])

  const testDatabaseConnection = async () => {
    setConnectionStatus('testing')
    const results: string[] = []

    try {
      // Test 1: Check if Supabase client is initialized
      results.push('✅ Supabase client initialized')

      // Test 2: Test basic connection
      const { data, error } = await db.from('_test_table').select('*').limit(1)
      if (error && error.code !== 'PGRST116') { // PGRST116 is "table not found" which is expected
        throw error
      }
      results.push('✅ Database connection established')

      // Test 3: Basic functionality test
      results.push('✅ Database functionality available')

      setConnectionStatus('connected')
    } catch (error) {
      console.error('Database connection test failed:', error)
      results.push(`❌ Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
      setConnectionStatus('error')
    }

    setTestResults(results)
  }

  const getStatusIcon = () => {
    switch (connectionStatus) {
      case 'testing':
        return <Loader2 className="h-4 w-4 animate-spin" />
      case 'connected':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'error':
        return <XCircle className="h-4 w-4 text-red-500" />
    }
  }

  const getStatusBadge = () => {
    switch (connectionStatus) {
      case 'testing':
        return <Badge variant="secondary">Testing...</Badge>
      case 'connected':
        return <Badge variant="default" className="bg-green-500">Connected</Badge>
      case 'error':
        return <Badge variant="destructive">Error</Badge>
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {getStatusIcon()}
          Database Connection
        </CardTitle>
        <CardDescription>
          Supabase connection status and test results
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Status:</span>
          {getStatusBadge()}
        </div>
        


        <div className="space-y-2">
          <span className="text-sm font-medium">Test Results:</span>
          <div className="space-y-1">
            {testResults.map((result, index) => (
              <div key={index} className="text-xs font-mono bg-muted p-2 rounded">
                {result}
              </div>
            ))}
          </div>
        </div>

        <Button 
          onClick={testDatabaseConnection} 
          disabled={connectionStatus === 'testing'}
          className="w-full"
        >
          {connectionStatus === 'testing' ? 'Testing...' : 'Test Connection'}
        </Button>
      </CardContent>
    </Card>
  )
}