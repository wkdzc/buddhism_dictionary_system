/**
 * 主頁面 - 整合所有 FastAPI 組件
 */
import React, { useState } from "react";
import { TermSearch, SearchParams } from "@/components/term/TermSearch";
import { TermList } from "@/components/term/TermList";
import { TermDetail } from "@/components/term/TermDetail";
import { Button } from "@/components/common/Button";
import { useApiHealth, useCreateTerm } from "@/hooks/useApi";
// import { useStatistics } from "@/hooks/useApi";
import { BuddhistTerm, BuddhistTermCreate } from "@/api/client";
import { Plus, AlertCircle, Download } from "lucide-react";

export const Home: React.FC = () => {
  const [searchParams, setSearchParams] = useState<SearchParams>({
    limit: 9,
    skip: 0,
  });

  const [selectedTerm, setSelectedTerm] = useState<BuddhistTerm | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const {
    isHealthy,
    loading: healthLoading,
    error: healthError,
  } = useApiHealth();
  // const { statistics, loading: statsLoading } = useStatistics();
  const { createTerm, loading: creating } = useCreateTerm();

  const handleSearch = (params: SearchParams) => {
    setSearchParams(params);
  };

  const handleCreateTerm = async (termData: BuddhistTermCreate) => {
    try {
      await createTerm(termData);
      // 這裡可以添加成功提示
      console.log("詞彙創建成功");
    } catch (error) {
      // 錯誤已經在 useCreateTerm 中處理
      console.error("創建詞彙失敗:", error);
    }
  };

  const handleViewDetail = (term: BuddhistTerm) => {
    setSelectedTerm(term);
    setIsEditMode(false);
    setIsDetailModalOpen(true);
  };

  const handleEdit = (term: BuddhistTerm) => {
    setSelectedTerm(term);
    setIsEditMode(true);
    setIsDetailModalOpen(true);
  };

  const handleDelete = () => {
    // 刷新列表
    setRefreshTrigger(prev => prev + 1);
  };

  const handleUpdate = () => {
    // 刷新列表
    setRefreshTrigger(prev => prev + 1);
  };

  const handleExport = async () => {
    try {
      // 構建導出 URL，包含當前篩選條件
      const params = new URLSearchParams();
      if (searchParams.search) params.append('search', searchParams.search);
      if (searchParams.category) params.append('category', searchParams.category);
      if (searchParams.index_word) params.append('index_word', searchParams.index_word);

      const url = `http://localhost:8000/api/export/csv?${params.toString()}`;

      // 打開下載鏈接
      window.open(url, '_blank');
    } catch (error) {
      console.error('導出失敗:', error);
      alert('導出失敗，請稍後再試');
    }
  };

  // 獲取用戶角色（這裡假設為管理員，實際應該從認證系統獲取）
  const userRole = "admin";

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#EFE9E3' }}>
      {/* 頁頭 */}
      <header className="bg-white border-b shadow-sm" style={{ backgroundColor: '#C9B59C' }}>
        <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6" >
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                佛學詞典管理系統
              </h1>
              <p className="mt-1 text-sm text-gray-800">
                管理、查詢和編輯佛學詞彙資料
              </p>
            </div>

            <div className="flex items-center gap-4">
              {/* API 狀態指示器 */}
              <div className="flex items-center gap-2">
                {healthLoading ? (
                  <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                ) : healthError || !isHealthy ? (
                  <div className="flex items-center gap-2 text-red-600">
                    <AlertCircle size={16} />
                    <span className="text-sm">離線</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-green-600">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span className="text-sm text-gray-600">在線</span>
                  </div>
                )}
              </div>

              {/* 新增詞彙按鈕 */}
              <Button
                onClick={() => {
                  const termData = prompt("請輸入詞彙內容:");
                  if (termData) {
                    handleCreateTerm({
                      term: termData,
                      index_word: termData.charAt(0),
                      explanation: "請編輯解釋",
                    });
                  }
                }}
                disabled={!isHealthy || creating}
                loading={creating}
              >
                <Plus size={16} className="mr-1" />
                新增詞彙
              </Button>

              {/* 導出 CSV 按鈕 */}
              <Button
                variant="outline"
                onClick={handleExport}
                disabled={!isHealthy}
              >
                <Download size={16} className="mr-1" />
                導出 CSV
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* 主要內容 */}
      <main className="px-4 py-8 mx-auto max-w-7xl sm:px-6 lg:px-8">
        {/* 統計卡片
        {!statsLoading && statistics && (
          <div className="grid grid-cols-1 gap-6 mb-8 md:grid-cols-4">
            <div className="p-6 bg-white rounded-lg shadow">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <BarChart3 className="text-blue-600" size={24} />
                </div>
                <div className="ml-4">
                  <div className="text-2xl font-bold text-gray-900">
                    {statistics.total_terms}
                  </div>
                  <div className="text-sm text-gray-600">總詞彙數</div>
                </div>
              </div>
            </div>

            <div className="p-6 bg-white rounded-lg shadow">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <BarChart3 className="text-green-600" size={24} />
                </div>
                <div className="ml-4">
                  <div className="text-2xl font-bold text-gray-900">
                    {statistics.unique_index_words}
                  </div>
                  <div className="text-sm text-gray-600">唯一索引詞</div>
                </div>
              </div>
            </div>

            <div className="p-6 bg-white rounded-lg shadow">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <BarChart3 className="text-purple-600" size={24} />
                </div>
                <div className="ml-4">
                  <div className="text-2xl font-bold text-gray-900">
                    {Object.keys(statistics.categories).length}
                  </div>
                  <div className="text-sm text-gray-600">分類數量</div>
                </div>
              </div>
            </div>

            <div className="p-6 bg-white rounded-lg shadow">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <BarChart3 className="text-orange-600" size={24} />
                </div>
                <div className="ml-4">
                  <div className="text-2xl font-bold text-gray-900">
                    {statistics.categories["其他"] || 0}
                  </div>
                  <div className="text-sm text-gray-600">未分類詞彙</div>
                </div>
              </div>
            </div>
          </div>
        )} */}

        {/* 離線提示 */}
        {(healthError || !isHealthy) && (
          <div className="p-4 mb-6 border border-yellow-200 rounded-md bg-yellow-50">
            <div className="flex">
              <AlertCircle className="mr-3 text-yellow-400" size={20} />
              <div>
                <h3 className="text-sm font-medium text-yellow-800">
                  連接問題
                </h3>
                <div className="mt-2 text-sm text-yellow-700">
                  {healthError ||
                    "無法連接到後端服務，請檢查網路連接或聯繫管理員。"}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 搜尋區域 */}
        <div className="mb-8">
          <TermSearch
            onSearch={handleSearch}
            loading={false}
            initialParams={searchParams}
          />
        </div>

        {/* 詞彙列表 */}
        <TermList
          searchParams={searchParams}
          onEdit={handleEdit}
          onView={handleViewDetail}
          userRole={userRole}
          key={refreshTrigger}
        />
      </main>

      {/* 詞彙詳情模態框 */}
      <TermDetail
        term={selectedTerm}
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedTerm(null);
          setIsEditMode(false);
        }}
        onDelete={handleDelete}
        onUpdate={handleUpdate}
        editMode={isEditMode}
        userRole={userRole}
      />
    </div>
  );
};
