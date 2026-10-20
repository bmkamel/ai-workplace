import React from 'react';
import { useTranslation } from 'react-i18next';
import { CRITERIA } from '../constants/criteria';

export const CriteriaList = () => {
  const { i18n } = useTranslation();
  const currentLang = i18n.language as 'ar' | 'en';

  return (
    <div className="grid gap-4 p-4" dir={currentLang === 'ar' ? 'rtl' : 'ltr'}>
      {CRITERIA.map((criterion) => (
        <div key={criterion.id} className="p-4 border rounded-lg shadow-sm bg-white">
          <h3 className="text-lg font-bold">{criterion.label[currentLang]}</h3>
        </div>
      ))}
    </div>
  );
};