-- Register the four large study documents in the secure catalogue.
-- Apply only to reading-room-secure-db, after migrations 0001 and 0002.
-- The matching objects must first be uploaded by publish-large-documents-to-r2.yml.

INSERT OR IGNORE INTO resources
  (id, slug, title, description, category, object_key, source_path, file_name, content_type, price_paise, is_active)
VALUES
  ('chapterwise-mcq-compendium-docx',
   'chapterwise-mcq-revision-compendium-docx',
   'SHIVA Reading Room Chapterwise MCQ Revision Compendium (Word)',
   'Chapterwise revision compendium in editable Word format.',
   'UGC NET English · Revision Compendia',
   'downloads/SHIVA_Reading_Room_Chapterwise_MCQ_Revision_Compendium.docx',
   '/downloads/SHIVA_Reading_Room_Chapterwise_MCQ_Revision_Compendium.docx',
   'SHIVA_Reading_Room_Chapterwise_MCQ_Revision_Compendium.docx',
   'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 500, 1),
  ('chapterwise-mcq-compendium-pdf',
   'chapterwise-mcq-revision-compendium-pdf',
   'SHIVA Reading Room Chapterwise MCQ Revision Compendium (PDF)',
   'Chapterwise revision compendium in PDF format.',
   'UGC NET English · Revision Compendia',
   'downloads/SHIVA_Reading_Room_Chapterwise_MCQ_Revision_Compendium.pdf',
   '/downloads/SHIVA_Reading_Room_Chapterwise_MCQ_Revision_Compendium.pdf',
   'SHIVA_Reading_Room_Chapterwise_MCQ_Revision_Compendium.pdf',
   'application/pdf', 500, 1),
  ('master-chronological-guide-docx',
   'master-chronological-study-guide-docx',
   'SHIVA Reading Room Master Chronological Study Guide (Word)',
   'Master chronological study guide in editable Word format.',
   'Literary History · Study Guides',
   'downloads/SHIVA_Reading_Room_Master_Chronological_Study_Guide.docx',
   '/downloads/SHIVA_Reading_Room_Master_Chronological_Study_Guide.docx',
   'SHIVA_Reading_Room_Master_Chronological_Study_Guide.docx',
   'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 500, 1),
  ('master-chronological-guide-pdf',
   'master-chronological-study-guide-pdf',
   'SHIVA Reading Room Master Chronological Study Guide (PDF)',
   'Master chronological study guide in PDF format.',
   'Literary History · Study Guides',
   'downloads/SHIVA_Reading_Room_Master_Chronological_Study_Guide.pdf',
   '/downloads/SHIVA_Reading_Room_Master_Chronological_Study_Guide.pdf',
   'SHIVA_Reading_Room_Master_Chronological_Study_Guide.pdf',
   'application/pdf', 500, 1);
