import React from "react";
import { BuddhistTerm } from "@/api/client";
import { Card, CardContent, CardHeader, CardTitle } from "../common/Card";
import { Button } from "../common/Button";
import { formatDate, truncateText } from "../../utils";

interface TermCardProps {
  term: BuddhistTerm;
  onEdit?: (term: BuddhistTerm) => void;
  onDelete?: (id: number) => void;
  onView?: (term: BuddhistTerm) => void;
  showActions?: boolean;
  userRole?: string;
}

export const TermCard: React.FC<TermCardProps> = ({
  term,
  onEdit,
  onDelete,
  onView,
  showActions = true,
  userRole = "viewer",
}) => {
  const canEdit = userRole === "editor" || userRole === "admin";
  const canDelete = userRole === "editor" || userRole === "admin";

  return (
    <Card className="hover:shadow-md transition-shadow duration-200">
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="text-xl text-[#8B4513]">{term.term}</CardTitle>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#D2B48C] text-white">
            {term.category || "未分類"}
          </span>
        </div>
        <p className="text-sm text-gray-500">索引: {term.index_word}</p>
        {term.pinyin && (
          <p className="text-sm text-gray-500">拼音: {term.pinyin}</p>
        )}
      </CardHeader>

      <CardContent>
        <div className="space-y-3">
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-1">解釋</h4>
            <p className="text-sm text-gray-600">
              {truncateText(term.explanation || "", 100)}
            </p>
          </div>

          {term.source && (
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-1">
                資料來源
              </h4>
              <p className="text-sm text-gray-600">{term.source}</p>
            </div>
          )}

          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>創建於: {formatDate(term.created_at)}</span>
            <span>更新於: {formatDate(term.updated_at)}</span>
          </div>
        </div>

        {showActions && (
          <div className="mt-4 flex gap-2">
            <Button variant="outline" size="sm" onClick={() => onView?.(term)}>
              查看詳情
            </Button>
            {canEdit && onEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(term)}
              >
                校正
              </Button>
            )}
            {canDelete && onDelete && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  if (window.confirm(`確定要刪除詞彙「${term.term}」嗎？此操作無法復原。`)) {
                    onDelete(term.id);
                  }
                }}
              >
                刪除
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
