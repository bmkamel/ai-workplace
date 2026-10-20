import React from 'react';
import { useTranslation } from 'react-i18next';
import { IPSAS_STANDARDS } from '../../constants/ipsas-standards';

export const StandardsList = () => {
  const { i18n } = useTranslation();
  const currentLang = i18n.language === 'ar' ? 'ar' : 'en';
  const standards = IPSAS_STANDARDS[currentLang];

  return (
    <div className="grid gap-4 p-4" dir={currentLang === 'ar' ? 'rtl' : 'ltr'}>
      {standards.map((std) => (
        <div key={std.id} className="p-6 bg-white rounded-lg shadow-md border-s-4 border-blue-600">
          <h3 className="text-xl font-bold text-gray-900">{std.title}</h3>
          <p className="mt-2 text-gray-600">{std.description}</p>
        </div>
      ))}
    </div>
  );
};