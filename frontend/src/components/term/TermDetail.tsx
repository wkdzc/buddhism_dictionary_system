/**
 * 詞彙詳情組件 - 整合 FastAPI
 */
import React, { useState, useEffect } from "react";
import { useTerm, useDeleteTerm, useUpdateTerm, useCategories } from "@/hooks/useApi";
import { BuddhistTerm } from "@/api/client";
import { Card, CardContent, CardHeader, CardTitle } from "../common/Card";
import { Button } from "../common/Button";
import { Modal } from "../common/Modal";
import { LoadingSpinner } from "../common/LoadingSpinner";
import { Edit, Calendar, Hash, BookOpen, Tag, Trash2, Save, X } from "lucide-react";

interface TermDetailProps {
  termId?: number;
  term?: BuddhistTerm | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (term: BuddhistTerm) => void;
  onDelete?: () => void;
  onUpdate?: () => void;
  userRole?: string;
  editMode?: boolean;
}

export const TermDetail: React.FC<TermDetailProps> = ({
  termId,
  term: initialTerm,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onUpdate,
  userRole = "viewer",
  editMode: initialEditMode = false,
}) => {
  const { term, loading, error } = useTerm(termId);
  const { deleteTerm, loading: deleting } = useDeleteTerm();
  const { updateTerm, loading: updating } = useUpdateTerm();
  const { categories } = useCategories();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isEditing, setIsEditing] = useState(initialEditMode);
  const currentTerm = initialTerm || term;

  // 表單狀態
  const [formData, setFormData] = useState({
    term: "",
    index_word: "",
    pinyin: "",
    explanation: "",
    category: "",
    source: "",
  });

  // 當詞彙數據載入或變化時，更新表單
  useEffect(() => {
    if (currentTerm) {
      setFormData({
        term: currentTerm.term || "",
        index_word: currentTerm.index_word || "",
        pinyin: currentTerm.pinyin || "",
        explanation: currentTerm.explanation || "",
        category: currentTerm.category || "",
        source: currentTerm.source || "",
      });
    }
  }, [currentTerm]);

  // 當 editMode prop 變化時更新編輯狀態
  useEffect(() => {
    setIsEditing(initialEditMode);
  }, [initialEditMode]);

  const canEdit = userRole === "editor" || userRole === "admin";

  const handleDelete = async () => {
    if (!currentTerm) return;

    try {
      await deleteTerm(currentTerm.id);
      setShowDeleteConfirm(false);
      onClose();
      if (onDelete) {
        onDelete();
      }
    } catch (err) {
      console.error('刪除失敗:', err);
      alert('刪除失敗，請稍後再試');
    }
  };

  const handleSave = async () => {
    if (!currentTerm) return;

    try {
      await updateTerm(currentTerm.id, formData);
      setIsEditing(false);
      if (onUpdate) {
        onUpdate();
      }
      alert('更新成功！');
    } catch (err) {
      console.error('更新失敗:', err);
      alert('更新失敗，請稍後再試');
    }
  };

  const handleCancel = () => {
    if (currentTerm) {
      setFormData({
        term: currentTerm.term || "",
        index_word: currentTerm.index_word || "",
        pinyin: currentTerm.pinyin || "",
        explanation: currentTerm.explanation || "",
        category: currentTerm.category || "",
        source: currentTerm.source || "",
      });
    }
    setIsEditing(false);
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleString("zh-TW", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateString;
    }
  };

  if (!currentTerm && !loading) {
    return (
      <Modal isOpen={isOpen} onClose={onClose} title="詞彙詳情">
        <div className="text-center py-8">
          <p className="text-gray-500">詞彙不存在</p>
        </div>
      </Modal>
    );
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="詞彙詳情" size="lg">
      {loading && !currentTerm ? (
        <div className="flex justify-center items-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : error && !currentTerm ? (
        <div className="text-center py-8">
          <p className="text-red-500">載入失敗: {error}</p>
        </div>
      ) : currentTerm ? (
        <div className="space-y-6">
          {/* 主要信息 */}
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg p-6 border border-amber-200">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                {isEditing ? (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        詞彙名稱 *
                      </label>
                      <input
                        type="text"
                        value={formData.term}
                        onChange={(e) => setFormData({ ...formData, term: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                        placeholder="請輸入詞彙名稱"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          索引詞 *
                        </label>
                        <input
                          type="text"
                          value={formData.index_word}
                          onChange={(e) => setFormData({ ...formData, index_word: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                          placeholder="索引詞"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          分類
                        </label>
                        <select
                          value={formData.category}
                          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                        >
                          <option value="">請選擇分類</option>
                          {categories.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        拼音
                      </label>
                      <input
                        type="text"
                        value={formData.pinyin}
                        onChange={(e) => setFormData({ ...formData, pinyin: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                        placeholder="拼音"
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      {currentTerm.term}
                    </h2>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Hash size={16} />
                        <span>索引: {currentTerm.index_word}</span>
                      </div>
                      {currentTerm.category && (
                        <div className="flex items-center gap-1">
                          <Tag size={16} />
                          <span>分類: {currentTerm.category}</span>
                        </div>
                      )}
                    </div>
                    {currentTerm.pinyin && (
                      <div className="mt-4">
                        <h3 className="text-sm font-medium text-gray-700 mb-1">拼音</h3>
                        <p className="text-lg text-gray-900">{currentTerm.pinyin}</p>
                      </div>
                    )}
                  </>
                )}
              </div>

              {canEdit && !isEditing && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                  disabled={!initialEditMode || updating}
                >
                  <Edit size={16} className="mr-1" />
                  編輯
                </Button>
              )}
            </div>
          </div>

          {/* 詳細信息卡片 */}
          <div className="space-y-6">
            {/* 解釋 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen size={20} />
                  解釋
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isEditing ? (
                  <textarea
                    value={formData.explanation}
                    onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 min-h-[150px]"
                    placeholder="請輸入詞彙解釋"
                  />
                ) : (
                  <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                    {currentTerm.explanation || "無解釋"}
                  </p>
                )}
              </CardContent>
            </Card>

            {/* 資料來源 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Tag size={20} />
                  資料來源
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.source}
                    onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                    placeholder="資料來源"
                  />
                ) : (
                  <p className="text-gray-700">{currentTerm.source || "無來源"}</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* 系統信息 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar size={20} />
                系統信息
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 text-sm">
                <div>
                  <h4 className="font-medium text-gray-700 mb-1">創建時間</h4>
                  <p className="text-gray-600">
                    {formatDate(currentTerm.created_at)}
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-700 mb-1">最後更新</h4>
                  <p className="text-gray-600">
                    {formatDate(currentTerm.updated_at)}
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-700 mb-1">詞彙 ID</h4>
                  <p className="text-gray-600">#{currentTerm.id}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 操作按鈕 */}
          <div className="flex justify-between gap-3 pt-4 border-t">
            <div>
              {canEdit && !isEditing && (
                <Button
                  variant="danger"
                  onClick={() => setShowDeleteConfirm(true)}
                  disabled={!initialEditMode || deleting || updating}
                >
                  <Trash2 size={16} className="mr-1" />
                  刪除詞彙
                </Button>
              )}
            </div>
            <div className="flex gap-3">
              {isEditing ? (
                <>
                  <Button
                    variant="outline"
                    onClick={handleCancel}
                    disabled={updating}
                  >
                    <X size={16} className="mr-1" />
                    取消
                  </Button>
                  <Button
                    variant="primary"
                    onClick={handleSave}
                    disabled={updating || !formData.term || !formData.index_word}
                    loading={updating}
                  >
                    <Save size={16} className="mr-1" />
                    保存
                  </Button>
                </>
              ) : (
                <Button variant="outline" onClick={onClose}>
                  關閉
                </Button>
              )}
            </div>
          </div>

          {/* 刪除確認對話框 */}
          {showDeleteConfirm && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  確認刪除
                </h3>
                <p className="text-gray-600 mb-6">
                  確定要刪除詞彙「{currentTerm.term}」嗎？此操作無法復原。
                </p>
                <div className="flex justify-end gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setShowDeleteConfirm(false)}
                    disabled={deleting}
                  >
                    取消
                  </Button>
                  <Button
                    variant="danger"
                    onClick={handleDelete}
                    disabled={deleting}
                  >
                    {deleting ? '刪除中...' : '確認刪除'}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </Modal>
  );
};
