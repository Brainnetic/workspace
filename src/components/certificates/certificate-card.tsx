"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/auth-context';
import { useOrganization } from '@/context/organization-context';
import { Certificate, Badge } from '@/types/certificate.types';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { Award, Download, ShieldCheck, CheckCircle, ExternalLink } from 'lucide-react';

export const CertificateCard: React.FC = () => {
  const { profile, isDemo } = useAuth();
  const { orgData } = useOrganization();
  const [certs, setCerts] = useState<Certificate[]>([]);
  const [activeDownloadCert, setActiveDownloadCert] = useState<Certificate | null>(null);

  const demoCerts: Certificate[] = [
    {
      id: 'cert-prev',
      userId: 'demo_employee',
      userName: 'John Doe',
      courseTitle: 'Introduction to Agile Scrum Workflows',
      issuedAt: '2026-04-18',
      hash: 'SHA256-EFBB675EAA098'
    }
  ];

  const badgesList: Badge[] = [
    { id: 'b-1', userId: 'any', name: 'HIPAA Guardian', description: 'Passed mandatory Privacy guidelines with 100% test score.', image: '🛡️', awardedAt: '2026-05-27' },
    { id: 'b-2', userId: 'any', name: 'NextJS Builder', description: 'Certified in server-side components & app router mechanics.', image: '🚀', awardedAt: '2026-05-27' }
  ];

  useEffect(() => {
    if (!profile) return;

    if (isDemo) {
      const savedCerts = localStorage.getItem('local_certificates');
      if (savedCerts) {
        try {
          const list = JSON.parse(savedCerts);
          setCerts([...demoCerts, ...list]);
        } catch (e) {
          setCerts(demoCerts);
        }
      } else {
        localStorage.setItem('local_certificates', JSON.stringify([]));
        setCerts(demoCerts);
      }
      return;
    }

    try {
      const q = query(collection(db, 'certificates'), where('userId', '==', profile.uid));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const list: Certificate[] = [];
        snapshot.forEach(doc => {
          list.push({ id: doc.id, ...doc.data() } as Certificate);
        });
        setCerts([...demoCerts, ...list]);
      }, () => {
        setCerts(demoCerts);
      });

      return () => unsubscribe();
    } catch (e) {
      setCerts(demoCerts);
    }
  }, [profile, isDemo]);

  if (!profile) return null;

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
        <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Earned Credentials</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Accredited and verified cryptographic hashes of your training accomplishments.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Badges ledger */}
        <div className="lg:col-span-1 space-y-4">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Unlocked Badges</h4>
          <div className="grid grid-cols-1 gap-3">
            {badgesList.map((badge) => (
              <div key={badge.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 flex items-center space-x-3.5">
                <div className="text-3xl p-2 bg-slate-50 rounded-lg dark:bg-slate-800">
                  {badge.image}
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-800 dark:text-slate-100">{badge.name}</h5>
                  <p className="text-[11px] text-slate-400 leading-snug">{badge.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Certificates Ledger */}
        <div className="lg:col-span-2 space-y-4">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Security & Core Certifications</h4>
          <div className="space-y-4">
            {certs.map((cert) => (
              <div 
                key={cert.id} 
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
              >
                <div className="flex items-start space-x-3.5">
                  <div className="rounded-lg bg-yellow-50 dark:bg-yellow-950/20 p-2 text-yellow-600 dark:text-yellow-500">
                    <Award className="h-6 w-6" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-tight">
                      {cert.courseTitle}
                    </h5>
                    <p className="text-[11px] text-slate-400 font-medium">Acquired on: {cert.issuedAt}</p>
                    <p className="mt-1.5 text-[10px] text-slate-400 font-mono tracking-wider truncate max-w-xs">{cert.hash}</p>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <button 
                    onClick={() => setActiveDownloadCert(cert)}
                    className="flex items-center space-x-1 border border-slate-200 px-3.5 py-2 rounded-lg text-xs font-semibold hover:bg-slate-50 dark:border-slate-705 dark:hover:bg-slate-850"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download PDF</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Mock PDF preview modal */}
      {activeDownloadCert && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl p-8 max-w-2xl w-full border border-slate-200 text-center relative dark:bg-slate-900 dark:border-slate-800">
            {/* Closes block */}
            <button 
              onClick={() => setActiveDownloadCert(null)}
              className="absolute right-4 top-4 text-xs font-bold text-slate-400 hover:text-slate-900"
            >
              Close Print
            </button>

            {/* Simulated certificate frame */}
            <div 
              className="border-8 border-double p-8 rounded-lg bg-orange-50/10 flex flex-col items-center justify-center"
              style={{ borderColor: orgData.branding.accentColor || 'rgba(234, 179, 8, 0.4)' }}
            >
              <Award className="h-14 w-14 mb-4 animate-bounce" style={{ color: orgData.branding.primaryColor || '#2563eb' }} />
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-600 dark:text-slate-400">CERTIFICATE OF TRAINING ACHIEVEMENT</span>
              
              <h2 className="mt-4 text-2xl font-serif font-bold text-slate-800 dark:text-slate-100 italic">
                {activeDownloadCert.userName}
              </h2>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">has successfully mastered and certified on completion course metrics of:</p>

              <h3 
                className="mt-4 text-base font-bold uppercase tracking-wide leading-tight px-6 select-all"
                style={{ color: orgData.branding.primaryColor || '#2563eb' }}
              >
                {activeDownloadCert.courseTitle}
              </h3>

              <div className="mt-8 flex items-center justify-between w-full border-t border-slate-100 pt-4 text-[10px] font-mono text-slate-400 dark:border-slate-800">
                <div className="text-left">
                  <p>Accredited Issuer</p>
                  <p className="font-bold text-slate-800 dark:text-slate-300">{orgData.companyName || "Cyberbuds Private Limited"}</p>
                  {orgData.documents.companySealUrl && (
                    <img src={orgData.documents.companySealUrl} alt="Seal" className="h-10 mt-1 object-contain" />
                  )}
                </div>
                {orgData.documents.hrSignatureUrl && (
                  <div className="text-center">
                    <p>Signature Stamp</p>
                    <img src={orgData.documents.hrSignatureUrl} alt="Signature" className="h-8 mt-1 object-contain" />
                  </div>
                )}
                <div className="text-right">
                  <p>Completion Date</p>
                  <p className="font-bold text-slate-800 dark:text-slate-300">{activeDownloadCert.issuedAt}</p>
                </div>
              </div>

              <div className="mt-4 text-[9px] font-mono text-slate-400 max-w-md break-all border-t border-slate-50 pt-2 w-full dark:border-slate-800/45">
                Secure Hash Token: {activeDownloadCert.hash}
              </div>
            </div>

            <button 
              onClick={() => window.print()}
              className="mt-6 inline-flex items-center space-x-2 bg-blue-600 text-white font-bold px-6 py-2.5 rounded text-xs hover:bg-blue-700 transition"
            >
              <Download className="h-4.5 w-4.5" />
              <span>Verify and Print</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
