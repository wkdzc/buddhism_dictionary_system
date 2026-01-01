import React from 'react'
import { Term } from '@/stores/terms'
import { Button } from '@/components/Button'
import { Edit, X, User, Calendar, Tag, Globe, BookOpen, Info, Link } from 'lucide-react'

interface TermDetailProps {
  term: Term
  onEdit?: () => void
  onClose: () => void
}

export const TermDetail: React.FC<TermDetailProps> = ({ term, onEdit, onClose }) => {
  const getDifficultyColor = (level: number) => {
    const colors = {
      1: 'bg-green-100 text-green-800',
      2: 'bg-yellow-100 text-yellow-800',
      3: 'bg-orange-100 text-orange-800',
      4: 'bg-red-100 text-red-800',
      5: 'bg-purple-100 text-purple-800'
    }
    return colors[level as keyof typeof colors] || colors[3]
  }

  const getDifficultyText = (level: number) => {
    const texts = {
      1: '入門',
      2: '基礎',
      3: '中級',
      4: '高級',
      5: '專業'
    }
    return texts[level as keyof typeof texts] || '中級'
  }

  const renderMultilineText = (text: string) => {
    if (!text) return null
    return text.split('\n').map((line, index) => (
      <React.Fragment key={index}>
        {line}
        {index < text.split('\n').length - 1 && <br />}
      </React.Fragment>
    ))
  }

  const renderList = (text: string) => {
    if (!text) return null
    const items = text.split(',').map(item => item.trim()).filter(item => item)
    if (items.length === 0) return null
    
    return (
      <div className="flex flex-wrap gap-2">
        {items.map((item, index) => (
          <span key={index} className="bg-amber-100 text-amber-800 px-2 py-1 rounded text-sm">
            {item}
          </span>
        ))}
      </div>
    )
  }

  return (
    <div className="max-h-[80vh] overflow-y-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-6 rounded-lg mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">{term.term}</h2>
            {term.pinyin && (
              <p className="text-lg text-gray-600 mb-2">拼音: {term.pinyin}</p>
            )}
            <div className="flex items-center space-x-3">
              <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-sm font-medium">
                {term.category_name}
              </span>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(term.difficulty_level)}`}>
                {getDifficultyText(term.difficulty_level)}
              </span>
              {term.is_verified && (
                <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                  ✓ 已驗證
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="space-y-6">
        {/* Chinese Meaning */}
        {term.chinese_meaning && (
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
              <BookOpen className="w-5 h-5 mr-2 text-amber-600" />
              中文含義
            </h3>
            <p className="text-gray-700 leading-relaxed">{renderMultilineText(term.chinese_meaning)}</p>
          </div>
        )}

        {/* English Meaning */}
        {term.english_meaning && (
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
              <Globe className="w-5 h-5 mr-2 text-amber-600" />
              English Meaning
            </h3>
            <p className="text-gray-700 leading-relaxed">{renderMultilineText(term.english_meaning)}</p>
          </div>
        )}

        {/* Tibetan Meaning */}
        {term.tibetan_meaning && (
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">藏文含義</h3>
            <p className="text-gray-700 leading-relaxed">{renderMultilineText(term.tibetan_meaning)}</p>
          </div>
        )}

        {/* Sanskrit */}
        {term.sanskrit && (
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">梵文原文</h3>
            <p className="text-gray-700 font-mono text-lg">{term.sanskrit}</p>
          </div>
        )}

        {/* Description */}
        {term.description && (
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
              <Info className="w-5 h-5 mr-2 text-amber-600" />
              詳細說明
            </h3>
            <p className="text-gray-700 leading-relaxed">{renderMultilineText(term.description)}</p>
          </div>
        )}

        {/* Etymology */}
        {term.etymology && (
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">詞源</h3>
            <p className="text-gray-700 leading-relaxed">{renderMultilineText(term.etymology)}</p>
          </div>
        )}

        {/* Usage Notes */}
        {term.usage_notes && (
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">用法備註</h3>
            <p className="text-gray-700 leading-relaxed">{renderMultilineText(term.usage_notes)}</p>
          </div>
        )}

        {/* Cultural Context */}
        {term.cultural_context && (
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">文化背景</h3>
            <p className="text-gray-700 leading-relaxed">{renderMultilineText(term.cultural_context)}</p>
          </div>
        )}

        {/* Synonyms */}
        {term.synonyms && (
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">同義詞</h3>
            {renderList(term.synonyms)}
          </div>
        )}

        {/* Related Terms */}
        {term.related_terms && (
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
              <Link className="w-5 h-5 mr-2 text-amber-600" />
              相關詞彙
            </h3>
            {renderList(term.related_terms)}
          </div>
        )}

        {/* Sources */}
        {term.sources && (
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">參考來源</h3>
            <p className="text-gray-700 leading-relaxed">{renderMultilineText(term.sources)}</p>
          </div>
        )}

        {/* Metadata */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
            <Tag className="w-5 h-5 mr-2 text-amber-600" />
            元數據
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
            <div className="flex items-center">
              <User className="w-4 h-4 mr-2" />
              <span>創建者: {term.created_by_name}</span>
            </div>
            <div className="flex items-center">
              <Calendar className="w-4 h-4 mr-2" />
              <span>創建時間: {new Date(term.created_at).toLocaleDateString()}</span>
            </div>
            {term.updated_at !== term.created_at && (
              <div className="flex items-center md:col-span-2">
                <Calendar className="w-4 h-4 mr-2" />
                <span>更新時間: {new Date(term.updated_at).toLocaleDateString()}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200 mt-6">
        <Button
          variant="secondary"
          onClick={onClose}
          icon={X}
        >
          關閉
        </Button>
        {onEdit && (
          <Button
            onClick={onEdit}
            icon={Edit}
            className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700"
          >
            編輯
          </Button>
        )}
      </div>
    </div>
  )
}