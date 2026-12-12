import { useEffect, useReducer, useState, useSyncExternalStore } from 'react'
import { WORKSPACE_KEY, decodeWorkspace, loadWorkspace, saveWorkspace } from '../domain/storage.ts'
import { workspaceReducer } from '../domain/workspace.ts'
import { localStore, readText } from './browserStorage.ts'
import { createSaveStatus } from './saveStatus.ts'

export function useWorkspace() {
  const [loaded] = useState(() => loadWorkspace(localStore))
  const [workspace, dispatch] = useReducer(workspaceReducer, loaded.workspace)
  const [corruptNoticeOpen, setCorruptNoticeOpen] = useState(loaded.notice === 'corrupt')
  const [saveStatus] = useState(createSaveStatus)
  const saveFailed = useSyncExternalStore(saveStatus.subscribe, saveStatus.failed)

  useEffect(() => {
    if (readText(localStore, WORKSPACE_KEY) === JSON.stringify(workspace)) return
    saveStatus.report(saveWorkspace(localStore, workspace))
  }, [workspace, saveStatus])

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key !== WORKSPACE_KEY) return
      const next = decodeWorkspace(event.newValue)
      if (next !== null) dispatch({ type: 'workspace/replaced', workspace: next })
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  return {
    workspace,
    dispatch,
    corruptNoticeOpen,
    closeCorruptNotice: () => setCorruptNoticeOpen(false),
    saveFailed,
  }
}
