import React, { useState } from 'react';
import { ExternalLink, ShieldCheck, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useApp } from '../context/AppContext';

interface FooterProps {
  variant?: 'full' | 'compact';
}

type InfoModalTopic = 'privacy' | 'terms' | 'disclaimer' | null;

export function Footer({ variant = 'full' }: FooterProps) {
  const { navigate, setChatOpen, t, datasetMeta } = useApp();
  const [infoModal, setInfoModal] = useState<InfoModalTopic>(null);

  const datasetSourceUrl =
    datasetMeta?.attribution?.sourceUrl ||
    'https://huggingface.co/datasets/lakshya2476/indian-government-schemes-2025';
  const datasetCountLabel = datasetMeta?.importedCount
    ? datasetMeta.importedCount.toLocaleString()
    : '4,692';
  const snapshotDate = datasetMeta?.attribution?.snapshotDate || '2026-07-05';

  const modalCopy: Record<Exclude<InfoModalTopic, null>, { title: string; body: string[] }> = {
    privacy: {
      title: t.footer.privacyTitle,
      body: t.footer.privacyBody,
    },
    terms: {
      title: t.footer.termsTitle,
      body: t.footer.termsBody,
    },
    disclaimer: {
      title: t.footer.disclaimerTitle,
      body: t.footer.disclaimerBody,
    },
  };

  if (variant === 'compact') {
    return (
      <footer className="bg-[#0B2136] text-[#D0DCE5] border-t border-white/10 mt-14">
        <div className="ss-tricolor-hairline h-[2.5px] w-full" aria-hidden="true" />
        <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-6 space-y-3 text-xs">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#F4A340] shrink-0 mt-0.5 sm:mt-0" />
              <span className="text-white/85">
                <strong className="text-white">{t.footer.informationalNoticeLabel}</strong> {t.footer.compactNotice}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 shrink-0 text-white/85">
              <button
                type="button"
                onClick={() => navigate('home')}
                className="hover:text-[#F4A340] transition-colors"
              >
                {t.footer.home}
              </button>
              <button
                type="button"
                onClick={() => navigate('all-schemes')}
                className="hover:text-[#F4A340] transition-colors"
              >
                {t.header.navAllSchemes}
              </button>
              <button
                type="button"
                onClick={() => navigate('home', { section: 'faq' })}
                className="hover:text-[#F4A340] transition-colors"
              >
                {t.footer.faq}
              </button>
              <button
                type="button"
                onClick={() => navigate('guidance')}
                className="hover:text-[#F4A340] transition-colors"
              >
                {t.footer.applicationGuide}
              </button>
              <button
                type="button"
                onClick={() => setInfoModal('disclaimer')}
                className="hover:text-[#F4A340] transition-colors"
              >
                {t.footer.disclaimerLink}
              </button>
            </div>
          </div>
          <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-white/65">
            <span>
              {t.footer.compactCatalogPrefix} ({datasetCountLabel} {t.footer.catalogLicenseMid} {snapshotDate}) ·{' '}
              <strong className="text-white/90">CC BY 4.0</strong> (SmartDuke Technologies) · {t.footer.copyright}
            </span>
            <a
              href={datasetSourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#2DD4BF] hover:underline"
            >
              <span>{t.footer.datasetSourceShort}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {infoModal && (
          <FooterInfoDialog
            title={modalCopy[infoModal].title}
            paragraphs={modalCopy[infoModal].body}
            closeAria={t.footer.closeDialogAria}
            closeLabel={t.common.close}
            onClose={() => setInfoModal(null)}
          />
        )}
      </footer>
    );
  }

  return (
    <footer className="bg-[#0B2136] text-[#D0DCE5] mt-0">
      <div className="ss-tricolor-hairline h-[3px] w-full" aria-hidden="true" />
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: About SchemeSaathi */}
          <div>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="flex items-center gap-3 text-left mb-4"
            >
              <BrandLogo size={38} />
              <div>
                <div className="font-extrabold text-lg leading-tight text-white">SchemeSaathi</div>
                <div className="text-[11px] text-[#94A3B8] tracking-wide">{t.footer.brandSub}</div>
              </div>
            </button>
            <p className="text-sm text-[#CBD5E1] leading-relaxed mb-4">
              {t.footer.about}
            </p>
            <div className="inline-flex items-center gap-2 text-xs text-white/90 bg-white/10 px-3 py-1.5 rounded-lg border border-white/15">
              <ShieldCheck className="w-4 h-4 text-[#F4A340] shrink-0" />
              <span>{t.footer.independentBadge}</span>
            </div>
          </div>

          {/* Column 2: Explore Schemes */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              {t.footer.exploreSchemesHeading}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#CBD5E1]">
              <li>
                <button type="button" onClick={() => navigate('all-schemes')} className="hover:text-[#2DD4BF] transition-colors">
                  {t.header.navAllSchemes}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('home', { section: 'categories' })}
                  className="hover:text-[#2DD4BF] transition-colors"
                >
                  {t.header.navCategories}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('finder')} className="hover:text-[#2DD4BF] transition-colors">
                  {t.footer.finderLink}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('eligibility')} className="hover:text-[#2DD4BF] transition-colors">
                  {t.footer.eligibilityLink}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('dashboard', { tab: 'saved' })}
                  className="hover:text-[#2DD4BF] transition-colors"
                >
                  {t.header.navSavedSchemes}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('documents')} className="hover:text-[#2DD4BF] transition-colors">
                  {t.footer.documentsLink}
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Help, Policies & Quick Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              {t.footer.helpPoliciesHeading}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#CBD5E1]">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('home', { section: 'about' })}
                  className="hover:text-[#2DD4BF] transition-colors"
                >
                  {t.header.navAbout}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('home', { section: 'faq' })}
                  className="hover:text-[#2DD4BF] transition-colors"
                >
                  {t.footer.faqLink}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('guidance')}
                  className="hover:text-[#2DD4BF] transition-colors"
                >
                  {t.footer.guidanceLink}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setChatOpen(true)}
                  className="hover:text-[#2DD4BF] transition-colors"
                >
                  {t.footer.aiLink}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoModal('privacy')}
                  className="hover:text-[#2DD4BF] transition-colors"
                >
                  {t.footer.privacyLink}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoModal('terms')}
                  className="hover:text-[#2DD4BF] transition-colors"
                >
                  {t.footer.termsLink}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoModal('disclaimer')}
                  className="hover:text-[#2DD4BF] transition-colors"
                >
                  {t.footer.disclaimerLink}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className="hover:text-[#2DD4BF] transition-colors"
                >
                  {t.footer.adminLink}
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Official Portals & Citizen Support */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              {t.footer.officialResourcesHeading}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#CBD5E1]">
              {t.resources.map((res) => {
                const isInternal = res.url.startsWith('#/');
                return (
                  <li key={res.url}>
                    {isInternal ? (
                      <button
                        type="button"
                        onClick={() => navigate('guidance')}
                        className="inline-flex items-center gap-1.5 hover:text-[#2DD4BF] transition-colors text-left"
                      >
                        <span>{res.name.split(' (')[0]}</span>
                      </button>
                    ) : (
                      <a
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 hover:text-[#2DD4BF] transition-colors"
                      >
                        <span>{res.name.split(' (')[0]}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-75" />
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
            <p className="text-xs text-[#94A3B8] mt-4 leading-relaxed">
              {t.footer.helpline}
              <br />
              {t.footer.hours}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Disclaimer & Attribution Bar */}
      <div className="bg-[#08192A] border-t border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-4 space-y-2 text-xs text-[#94A3B8]">
          <div className="flex flex-col md:flex-row items-center justify-between gap-3">
            <p className="text-center md:text-left">{t.footer.fullDisclaimer}</p>
            <span className="shrink-0 whitespace-nowrap text-white/80 font-medium">{t.footer.copyright}</span>
          </div>
          <div className="pt-2 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#94A3B8]">
            <p className="text-center sm:text-left">
              {t.footer.catalogLicensePrefix} ({datasetCountLabel} {t.footer.catalogLicenseMid} {snapshotDate}) —{' '}
              <strong className="text-white/90">CC BY 4.0</strong> (
              <strong className="text-white/90">SmartDuke Technologies</strong>). {t.footer.catalogLicenseSuffix}
            </p>
            <a
              href={datasetSourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#2DD4BF] hover:underline shrink-0 whitespace-nowrap"
            >
              <span>{t.footer.datasetSourceFull}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {infoModal && (
        <FooterInfoDialog
          title={modalCopy[infoModal].title}
          paragraphs={modalCopy[infoModal].body}
          closeAria={t.footer.closeDialogAria}
          closeLabel={t.common.close}
          onClose={() => setInfoModal(null)}
        />
      )}
    </footer>
  );
}

function FooterInfoDialog({
  title,
  paragraphs,
  closeAria,
  closeLabel,
  onClose,
}: {
  title: string;
  paragraphs: string[];
  closeAria: string;
  closeLabel: string;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B2136]/75 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="footer-info-title"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-dark-surface border border-[#E2E8F0] dark:border-dark-outline rounded-2xl max-w-lg w-full p-6 shadow-2xl text-[#1F2937] dark:text-dark-on-surface"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <h3 id="footer-info-title" className="text-lg font-bold text-[#12365A] dark:text-dark-on-surface">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeAria}
            className="p-1.5 rounded-lg bg-[#F4F6F8] dark:bg-dark-surface-container text-[#64748B] hover:text-[#12365A] dark:hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="space-y-3 text-sm text-[#475569] dark:text-dark-on-surface-muted leading-relaxed">
          {paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#0F766E] text-white text-xs font-semibold hover:bg-[#0B5D56] transition-colors"
          >
            {closeLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
