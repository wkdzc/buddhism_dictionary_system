/**
 * 詞彙列表組件 - 整合 FastAPI
 */
import React, { useState, useEffect } from "react";
import { useTerms, useDeleteTerm } from "@/hooks/useApi";
import { TermCard } from "./TermCard";
import { LoadingSpinner } from "../common/LoadingSpinner";
import { Empty } from "../common/Empty";
import { Button } from "../common/Button";
import { BuddhistTerm } from "@/api/client";

interface TermListProps {
  searchParams?: {
    search?: string;
    category?: string;
    index_word?: string;
    limit?: number;
    skip?: number;
  };
  onEdit?: (term: BuddhistTerm) => void;
  onView?: (term: BuddhistTerm) => void;
  userRole?: string;
}

export const TermList: React.FC<TermListProps> = ({
  searchParams = {},
  onEdit,
  onView,
  userRole = "viewer",
}) => {
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = searchParams.limit || 9;

  // 構建查詢參數，確保 currentPage 變化時會觸發重新獲取
  const queryParams = {
    ...searchParams,
    skip: currentPage * pageSize,
    limit: pageSize,
  };

  const { terms, total, loading, error, refetch } = useTerms(queryParams);

  // 調試信息（開發時使用）
  useEffect(() => {
    console.log('TermList - 分頁狀態:', {
      currentPage,
      pageSize,
      skip: queryParams.skip,
      total,
      termsCount: terms.length,
    });
  }, [currentPage, pageSize, queryParams.skip, total, terms.length]);

  const { deleteTerm, loading: deleting } = useDeleteTerm();

  // 當搜尋參數變化時重置到第一頁
  useEffect(() => {
    setCurrentPage(0);
  }, [searchParams.search, searchParams.category, searchParams.index_word]);

  const handleDelete = async (id: number) => {
    try {
      await deleteTerm(id);
      // 重新獲取當前頁面的數據
      refetch();
    } catch (error) {
      console.error("刪除詞彙失敗:", error);
      // 發生錯誤時重新獲取列表
      refetch();
    }
  };

  const handlePreviousPage = () => {
    console.log('點擊上一頁，當前頁:', currentPage);
    if (currentPage > 0) {
      setCurrentPage((prev) => {
        console.log('上一頁：從', prev, '變為', prev - 1);
        return prev - 1;
      });
    }
  };

  const handleNextPage = () => {
    const maxPage = Math.ceil(total / pageSize) - 1;
    console.log('點擊下一頁，當前頁:', currentPage, '最大頁:', maxPage, '總數:', total);
    if (currentPage < maxPage) {
      setCurrentPage((prev) => {
        console.log('下一頁：從', prev, '變為', prev + 1);
        return prev + 1;
      });
    } else {
      console.log('已是最後一頁，無法繼續');
    }
  };

  const handleRefresh = () => {
    refetch();
  };

  // 計算分頁信息
  const totalPages = total > 0 ? Math.ceil(total / pageSize) : 1;
  const hasMore = currentPage < totalPages - 1;
  const isFirstPage = currentPage === 0;
  const isLastPage = totalPages > 0 && currentPage >= totalPages - 1;
  
  // 調試分頁信息
  useEffect(() => {
    console.log('分頁計算:', {
      total,
      pageSize,
      totalPages,
      currentPage,
      isFirstPage,
      isLastPage,
      hasMore,
    });
  }, [total, pageSize, totalPages, currentPage, isFirstPage, isLastPage, hasMore]);

  if (loading && terms.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error && terms.length === 0) {
    return (
      <div className="py-12 text-center">
        <Empty
          title="載入失敗"
          description={error}
          action={
            <Button onClick={handleRefresh} variant="outline">
              重新載入
            </Button>
          }
        />
      </div>
    );
  }

  if (!loading && terms.length === 0) {
    return (
      <div className="py-12 text-center">
        <Empty
          title="沒有找到詞彙"
          description="試試調整搜尋條件或分類篩選"
          action={
            <Button onClick={handleRefresh} variant="outline">
              重新搜尋
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 列表統計信息和分頁控件 */}
      <div className="flex items-center justify-between">
        {/* 左側：統計信息 */}
        <div className="text-sm text-gray-600">
          <span>
            第 {currentPage + 1} / {totalPages || 1} 頁，共 {total} 個詞彙（本頁顯示 {terms.length} 個）
          </span>
        </div>

        {/* 右側：分頁導航按鈕 */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePreviousPage}
            disabled={isFirstPage || loading || deleting}
            type="button"
          >
            上一頁
          </Button>

          <span className="px-2 text-sm text-gray-600">
            第 {currentPage + 1} / {totalPages || 1} 頁
          </span>

          <Button
            variant="outline"
            size="sm"
            onClick={handleNextPage}
            disabled={isLastPage || loading || deleting}
            type="button"
          >
            下一頁
          </Button>

          {currentPage > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(0)}
              disabled={loading}
              type="button"
            >
              回到第一頁
            </Button>
          )}
        </div>
      </div>

      {/* 詞彙列表 */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {terms.map((term) => (
          <TermCard
            key={term.id}
            term={term}
            onEdit={onEdit}
            onDelete={handleDelete}
            onView={onView}
            userRole={userRole}
          />
        ))}
      </div>

      {/* 錯誤提示 */}
      {error && (
        <div className="py-4 text-center">
          <div className="text-sm text-red-600">{error}</div>
          <Button
            onClick={handleRefresh}
            variant="outline"
            size="sm"
            className="mt-2"
          >
            重新載入
          </Button>
        </div>
      )}
    </div>
  );
};
