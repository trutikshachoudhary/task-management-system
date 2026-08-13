'use client';

import { useState } from 'react';
import { Menu, Search, SlidersHorizontal, Plus, ListFilter } from 'lucide-react';
import { FieldKey, FieldsDropdown } from './FieldsDropdown';
import { ThemeToggle } from './ThemeToggle';
import {
  countActiveFilters,
  FilterDropdown,
  TaskFilters,
} from './FilterDropdown';
import { Task, User } from '@/lib/api';

export function TopBar({
  title,
  view,
  onViewChange,
  visibleFields,
  onToggleField,
  search,
  onSearchChange,
  onAddTask,
  onMenuClick,
  filters,
  onFiltersChange,
  tasks,
  users,
  addLabel = 'Add Task',
}: {
  title: string;
  view: 'list' | 'board';
  onViewChange: (view: 'list' | 'board') => void;
  visibleFields: Record<FieldKey, boolean>;
  onToggleField: (field: FieldKey) => void;
  search: string;
  onSearchChange: (value: string) => void;
  onAddTask: () => void;
  onMenuClick: () => void;
  filters?: TaskFilters;
  onFiltersChange?: (filters: TaskFilters) => void;
  tasks?: Task[];
  users?: User[];
  addLabel?: string;
}) {
  const [fieldsOpen, setFieldsOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="flex items-center justify-between border-b border-border bg-surface px-4 py-3 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-md p-1.5 text-text-secondary hover:bg-surface-muted md:hidden"
        >
          <Menu className="h-4.5 w-4.5" />
        </button>
        <h1 className="text-base font-semibold text-text-primary">{title}</h1>
      </div>

      <div className="flex items-center gap-2">
        {searchOpen ? (
          <input
            autoFocus
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            onBlur={() => !search && setSearchOpen(false)}
            placeholder="Search… (⌘F)"
            className="h-9 w-40 rounded-md border border-border bg-canvas px-3 text-sm text-text-primary outline-none focus:border-accent-500 sm:w-56"
          />
        ) : (
          <button
            onClick={() => setSearchOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-surface text-text-secondary hover:bg-surface-muted"
          >
            <Search className="h-4 w-4" />
          </button>
        )}

        <div className="relative hidden sm:block">
          <button
            onClick={() => setFieldsOpen((v) => !v)}
            className="flex h-9 items-center gap-1.5 rounded-md border border-border bg-surface px-3 text-sm font-medium text-text-secondary hover:bg-surface-muted"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Fields
          </button>
          {fieldsOpen && (
            <FieldsDropdown
              view={view}
              onViewChange={onViewChange}
              visibleFields={visibleFields}
              onToggleField={onToggleField}
              onClose={() => setFieldsOpen(false)}
            />
          )}
        </div>

        {filters && onFiltersChange && (
          <div className="relative">
            <button
              onClick={() => setFilterOpen((v) => !v)}
              className="flex h-9 items-center gap-1.5 rounded-md border border-border bg-surface px-3 text-sm font-medium text-text-secondary hover:bg-surface-muted"
            >
              <ListFilter className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Filter</span>
              {countActiveFilters(filters) > 0 && (
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-accent-500 text-[10px] font-semibold text-white">
                  {countActiveFilters(filters)}
                </span>
              )}
            </button>
            {filterOpen && (
              <FilterDropdown
                filters={filters}
                onChange={onFiltersChange}
                tasks={tasks ?? []}
                users={users ?? []}
                onClose={() => setFilterOpen(false)}
              />
            )}
          </div>
        )}

        <ThemeToggle />

        <button
          onClick={onAddTask}
          className="flex h-9 items-center gap-1.5 rounded-md bg-text-primary px-3 text-sm font-medium text-canvas hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{addLabel}</span>
        </button>
      </div>
    </header>
  );
}
