"""
佛學詞典資料模型
"""

from sqlalchemy import (
    BigInteger,
    Column,
    DateTime,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.sql import func

from .database import Base


class BuddhistTerm(Base):
    """佛學詞彙模型"""

    __tablename__ = "buddhist_terms"

    id = Column(Integer, primary_key=True, index=True)
    term = Column(String(100), nullable=False, comment="佛學詞彙分詞")
    index_word = Column(String(50), nullable=False, comment="索引單詞")
    explanation = Column(Text, comment="詞彙解釋說明")
    pinyin = Column(String(100), comment="拼音標註")
    category = Column(String(50), comment="詞彙分類")
    source = Column(Text, comment="資料來源")
    created_at = Column(DateTime, default=func.now(), comment="建立時間")
    updated_at = Column(
        DateTime, default=func.now(), onupdate=func.now(), comment="最後更新時間"
    )

    # 唯一約束：同一個分詞和索引詞的組合不能重複
    __table_args__ = (UniqueConstraint("term", "index_word", name="uk_term_index"),)

    def __repr__(self):
        return f"<BuddhistTerm(id={self.id}, term='{self.term}', index_word='{self.index_word}')>"

    def to_dict(self):
        """轉換為字典格式"""
        return {
            "id": self.id,
            "term": self.term,
            "index_word": self.index_word,
            "explanation": self.explanation,
            "pinyin": self.pinyin,
            "category": self.category,
            "source": self.source,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
