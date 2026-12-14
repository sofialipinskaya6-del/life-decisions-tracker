import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../auth/AuthContext.jsx'
import { createDecisionsRepo } from './decisionsRepo.js'

export function useDecisionsRepo() {
  const { user } = useAuth()
  return useMemo(() => createDecisionsRepo(user.id), [user.id])
}

export function useDecisions() {
  const repo = useDecisionsRepo()
  const [state, setState] = useState({ loading: true, decisions: [] })

  const reload = useCallback(async () => {
    const decisions = await repo.list()
    setState({ loading: false, decisions })
  }, [repo])

  useEffect(() => {
    reload()
  }, [reload])

  return { ...state, reload }
}

export function useDecision(id) {
  const repo = useDecisionsRepo()
  const [state, setState] = useState({ loading: true, decision: null })

  const reload = useCallback(async () => {
    const decision = await repo.get(id)
    setState({ loading: false, decision })
  }, [repo, id])

  useEffect(() => {
    reload()
  }, [reload])

  const setDecision = useCallback((decision) => setState({ loading: false, decision }), [])

  return { ...state, reload, setDecision, repo }
}
