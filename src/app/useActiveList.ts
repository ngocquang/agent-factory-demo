import { useState } from 'react'
import type { ListId, Workspace } from '../domain/types.ts'
import { activeListOf } from '../domain/workspace.ts'
import { readText, tabStore, writeText } from './browserStorage.ts'

const ACTIVE_LIST_KEY = 'so-muc.active-list'

export function useActiveList(workspace: Workspace): readonly [ListId, (id: ListId) => void] {
  const [wanted, setWanted] = useState(() => readText(tabStore, ACTIVE_LIST_KEY))
  const match = workspace.lists.find((list) => list.id === wanted)
  const activeId = activeListOf(workspace, match === undefined ? null : match.id)

  function select(id: ListId) {
    setWanted(id)
    writeText(tabStore, ACTIVE_LIST_KEY, id)
  }

  return [activeId, select]
}
