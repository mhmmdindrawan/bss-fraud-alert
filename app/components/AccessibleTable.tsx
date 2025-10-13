'use client';

import React, { useState, useMemo } from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AccessibleButton } from './AccessibleButton';
import { FormInput } from './AccessibleForm';

// Table Types
export interface Column<T = any> {
  key: string;
  header: string;
  accessor?: keyof T | ((row: T) => any);
  sortable?: boolean;
  searchable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
  render?: (value: any, row: T, index: number) => React.ReactNode;
}

export interface TableProps<T = any> {
  data: T[];
  columns: Column<T>[];
  caption?: string;
  sortable?: boolean;
  searchable?: boolean;
  pagination?: boolean;
  pageSize?: number;
  loading?: boolean;
  emptyMessage?: string;
  className?: string;
  onRowClick?: (row: T, index: number) => void;
  selectedRows?: Set<number>;
  onRowSelect?: (index: number, selected: boolean) => void;
  selectAll?: boolean;
  onSelectAll?: (selected: boolean) => void;
}

// Sort Types
type SortDirection = 'asc' | 'desc' | null;
interface SortState {
  column: string | null;
  direction: SortDirection;
}

// Table Component
export function AccessibleTable<T = any>({
  data,
  columns,
  caption,
  sortable = true,
  searchable = true,
  pagination = true,
  pageSize = 10,
  loading = false,
  emptyMessage = 'No data available',
  className,
  onRowClick,
  selectedRows,
  onRowSelect,
  selectAll,
  onSelectAll,
}: TableProps<T>) {
  const [sortState, setSortState] = useState<SortState>({
    column: null,
    direction: null,
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Filter data based on search term
  const filteredData = useMemo(() => {
    if (!searchTerm || !searchable) return data;

    return data.filter((row) => {
      return columns.some((column) => {
        if (!column.searchable) return false;
        
        let value;
        if (typeof column.accessor === 'function') {
          value = column.accessor(row);
        } else if (column.accessor) {
          value = row[column.accessor];
        } else {
          value = row[column.key as keyof T];
        }

        return String(value).toLowerCase().includes(searchTerm.toLowerCase());
      });
    });
  }, [data, searchTerm, columns, searchable]);

  // Sort data
  const sortedData = useMemo(() => {
    if (!sortState.column || !sortState.direction) return filteredData;

    const column = columns.find((col) => col.key === sortState.column);
    if (!column) return filteredData;

    return [...filteredData].sort((a, b) => {
      let aValue, bValue;

      if (typeof column.accessor === 'function') {
        aValue = column.accessor(a);
        bValue = column.accessor(b);
      } else if (column.accessor) {
        aValue = a[column.accessor];
        bValue = b[column.accessor];
      } else {
        aValue = a[column.key as keyof T];
        bValue = b[column.key as keyof T];
      }

      // Handle null/undefined values
      if (aValue == null && bValue == null) return 0;
      if (aValue == null) return 1;
      if (bValue == null) return -1;

      // Convert to strings for comparison
      const aStr = String(aValue).toLowerCase();
      const bStr = String(bValue).toLowerCase();

      if (aStr < bStr) return sortState.direction === 'asc' ? -1 : 1;
      if (aStr > bStr) return sortState.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredData, sortState, columns]);

  // Paginate data
  const paginatedData = useMemo(() => {
    if (!pagination) return sortedData;

    const startIndex = (currentPage - 1) * pageSize;
    return sortedData.slice(startIndex, startIndex + pageSize);
  }, [sortedData, currentPage, pageSize, pagination]);

  // Pagination info
  const totalPages = Math.ceil(sortedData.length / pageSize);
  const startRow = (currentPage - 1) * pageSize + 1;
  const endRow = Math.min(currentPage * pageSize, sortedData.length);

  // Handle sorting
  const handleSort = (columnKey: string) => {
    const column = columns.find((col) => col.key === columnKey);
    if (!column?.sortable) return;

    setSortState((prev) => {
      if (prev.column === columnKey) {
        // Cycle through: asc -> desc -> null
        const newDirection: SortDirection = 
          prev.direction === 'asc' ? 'desc' : 
          prev.direction === 'desc' ? null : 'asc';
        
        return {
          column: newDirection ? columnKey : null,
          direction: newDirection,
        };
      } else {
        return { column: columnKey, direction: 'asc' };
      }
    });
  };

  // Handle row selection
  const handleRowSelect = (index: number, selected: boolean) => {
    onRowSelect?.(index, selected);
  };

  // Handle select all
  const handleSelectAll = (selected: boolean) => {
    onSelectAll?.(selected);
  };

  // Get cell value
  const getCellValue = (row: T, column: Column<T>) => {
    if (typeof column.accessor === 'function') {
      return column.accessor(row);
    } else if (column.accessor) {
      return row[column.accessor];
    } else {
      return row[column.key as keyof T];
    }
  };

  return (
    <div className={cn('space-y-md-em', className)}>
      {/* Search */}
      {searchable && (
        <div className="flex items-center gap-sm-em">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <FormInput
              type="text"
              placeholder="Search table..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              aria-label="Search table data"
            />
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table 
          className="accessible-table w-full"
          role="table"
          aria-label={caption || 'Data table'}
        >
          {caption && (
            <caption className="table-caption sr-only">
              {caption}
            </caption>
          )}
          
          <thead>
            <tr role="row">
              {/* Select All Column */}
              {onSelectAll && (
                <th 
                  scope="col"
                  className="table-header w-12"
                  role="columnheader"
                >
                  <input
                    type="checkbox"
                    checked={selectAll || false}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    aria-label="Select all rows"
                    className="w-4 h-4 text-primary-600 border-2 border-gray-300 rounded focus-enhanced"
                  />
                </th>
              )}
              
              {/* Data Columns */}
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cn(
                    'table-header',
                    {
                      'cursor-pointer hover:bg-gray-50': column.sortable && sortable,
                      'text-left': column.align === 'left' || !column.align,
                      'text-center': column.align === 'center',
                      'text-right': column.align === 'right',
                    }
                  )}
                  style={{ width: column.width }}
                  role="columnheader"
                  aria-sort={
                    sortState.column === column.key
                      ? sortState.direction === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : column.sortable
                      ? 'none'
                      : undefined
                  }
                  onClick={() => column.sortable && sortable && handleSort(column.key)}
                  onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && column.sortable && sortable) {
                      e.preventDefault();
                      handleSort(column.key);
                    }
                  }}
                  tabIndex={column.sortable && sortable ? 0 : undefined}
                >
                  <div className="flex items-center gap-xs-em">
                    <span>{column.header}</span>
                    {column.sortable && sortable && (
                      <span className="sort-indicator">
                        {sortState.column === column.key ? (
                          sortState.direction === 'asc' ? (
                            <ChevronUp className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="w-4 h-4" aria-hidden="true" />
                          )
                        ) : (
                          <ChevronsUpDown className="w-4 h-4 text-gray-400" aria-hidden="true" />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          
          <tbody>
            {loading ? (
              <tr>
                <td 
                  colSpan={columns.length + (onSelectAll ? 1 : 0)}
                  className="table-cell text-center py-lg-em"
                >
                  <div className="loading-spinner mx-auto" />
                  <span className="sr-only">Loading table data</span>
                </td>
              </tr>
            ) : paginatedData.length === 0 ? (
              <tr>
                <td 
                  colSpan={columns.length + (onSelectAll ? 1 : 0)}
                  className="table-cell text-center py-lg-em text-gray-500"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              paginatedData.map((row, index) => {
                const globalIndex = (currentPage - 1) * pageSize + index;
                const isSelected = selectedRows?.has(globalIndex) || false;
                
                return (
                  <tr
                    key={index}
                    role="row"
                    className={cn(
                      'table-row',
                      {
                        'cursor-pointer hover:bg-gray-50': onRowClick,
                        'bg-primary-50': isSelected,
                      }
                    )}
                    onClick={() => onRowClick?.(row, globalIndex)}
                    onKeyDown={(e) => {
                      if ((e.key === 'Enter' || e.key === ' ') && onRowClick) {
                        e.preventDefault();
                        onRowClick(row, globalIndex);
                      }
                    }}
                    tabIndex={onRowClick ? 0 : undefined}
                    aria-selected={isSelected}
                  >
                    {/* Select Column */}
                    {onRowSelect && (
                      <td className="table-cell w-12" role="gridcell">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => {
                            e.stopPropagation();
                            handleRowSelect(globalIndex, e.target.checked);
                          }}
                          aria-label={`Select row ${globalIndex + 1}`}
                          className="w-4 h-4 text-primary-600 border-2 border-gray-300 rounded focus-enhanced"
                        />
                      </td>
                    )}
                    
                    {/* Data Columns */}
                    {columns.map((column) => {
                      const value = getCellValue(row, column);
                      const displayValue = column.render 
                        ? column.render(value, row, globalIndex)
                        : value;
                      
                      return (
                        <td
                          key={column.key}
                          className={cn(
                            'table-cell',
                            {
                              'text-left': column.align === 'left' || !column.align,
                              'text-center': column.align === 'center',
                              'text-right': column.align === 'right',
                            }
                          )}
                          role="gridcell"
                        >
                          {displayValue}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination && totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm-rem text-gray-700">
            Showing {startRow} to {endRow} of {sortedData.length} results
          </div>
          
          <div className="flex items-center gap-xs-em">
            <AccessibleButton
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
              aria-label="Go to first page"
            >
              First
            </AccessibleButton>
            
            <AccessibleButton
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              aria-label="Go to previous page"
            >
              Previous
            </AccessibleButton>
            
            <span className="text-sm-rem text-gray-700 px-sm-em">
              Page {currentPage} of {totalPages}
            </span>
            
            <AccessibleButton
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              aria-label="Go to next page"
            >
              Next
            </AccessibleButton>
            
            <AccessibleButton
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
              aria-label="Go to last page"
            >
              Last
            </AccessibleButton>
          </div>
        </div>
      )}
    </div>
  );
}