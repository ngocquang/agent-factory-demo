import { useEffect, useRef, useState } from 'react'
import type { ListId, ListName, TaskList } from '../domain/types.ts'
import { openTasks } from '../domain/workspace.ts'
import { findTab } from '../app/taskDom.ts'
import { useFocusAfterRender } from '../app/useFocusAfterRender.ts'
import { DotsGlyph, PlusGlyph } from './icons.tsx'
import { ListNameField } from './ListNameField.tsx'
import { Menu } from './Menu.tsx'
import type { MenuEntry } from './Menu.tsx'
import './ListTabs.css'

type ListTabsProps = {
  readonly lists: readonly TaskList[]
  readonly activeId: ListId
  readonly onSelect: (id: ListId) => void
  readonly onAdd: (name: ListName) => void
  readonly onRename: (id: ListId, name: ListName) => void
  readonly onDelete: (id: ListId) => void
}

export function ListTabs({ lists, activeId, onSelect, onAdd, onRename, onDelete }: ListTabsProps) {
  const [renamingId, setRenamingId] = useState<ListId | null>(null)
  const [adding, setAdding] = useState(false)
  const activeRef = useRef<HTMLLIElement>(null)
  const newTabRef = useRef<HTMLButtonElement>(null)
  const focusAfterRender = useFocusAfterRender()

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [activeId])

  return (
    <nav className="tabs" aria-label="Danh sách việc">
      <ul className="tab-row">
        {lists.map((list) => {
          const active = list.id === activeId
          const count = openTasks(list).length
          const entries: MenuEntry[] = [
            { kind: 'action', key: 'rename', label: 'Đổi tên', onSelect: () => setRenamingId(list.id) },
          ]
          if (lists.length > 1) {
            entries.push({ kind: 'action', key: 'delete', label: 'Xóa danh sách', onSelect: () => onDelete(list.id) })
          }
          return (
            <li key={list.id} ref={active ? activeRef : undefined} className="tab-slot" data-active={active || undefined}>
              {renamingId === list.id ? (
                <ListNameField
                  initial={list.name}
                  label={`Đổi tên danh sách «${list.name}»`}
                  placeholder="Tên danh sách"
                  requireName={false}
                  onSubmit={(name, byKey) => {
                    onRename(list.id, name)
                    setRenamingId(null)
                    if (byKey) focusAfterRender(() => findTab(list.id))
                  }}
                  onCancel={(byKey) => {
                    setRenamingId(null)
                    if (byKey) focusAfterRender(() => findTab(list.id))
                  }}
                />
              ) : (
                <>
                  <button
                    type="button"
                    className="tab"
                    data-tab-id={list.id}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => onSelect(list.id)}
                    onDoubleClick={() => setRenamingId(list.id)}
                  >
                    <span className="tab-name">{list.name}</span>
                    {count > 0 && (
                      <span className="tab-count">
                        <span aria-hidden="true">{count}</span>
                        <span className="visually-hidden">, {count} việc chưa xong</span>
                      </span>
                    )}
                  </button>
                  {active && (
                    <Menu
                      label={`Tùy chọn cho danh sách «${list.name}»`}
                      triggerClassName="tab-menu-trigger"
                      align="start"
                      trigger={<DotsGlyph />}
                      entries={entries}
                    />
                  )}
                </>
              )}
            </li>
          )
        })}
        <li className="tab-slot tab-slot-new">
          {adding ? (
            <ListNameField
              initial=""
              label="Tên danh sách mới"
              placeholder="Tên danh sách"
              requireName
              onSubmit={(name) => {
                setAdding(false)
                onAdd(name)
              }}
              onCancel={(byKey) => {
                setAdding(false)
                if (byKey) focusAfterRender(() => newTabRef.current)
              }}
            />
          ) : (
            <button
              ref={newTabRef}
              type="button"
              className="tab tab-new"
              aria-label="Thêm danh sách"
              onClick={() => setAdding(true)}
            >
              <PlusGlyph />
              <span className="tab-new-label">Danh sách</span>
            </button>
          )}
        </li>
      </ul>
    </nav>
  )
}
