import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Copy, MousePointerClick, QrCode } from 'lucide-react';
import AppShell from '../components/AppShell.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import DataTable from '../components/DataTable.jsx';
import { useToast } from '../hooks/useToast.js';
import { getMyShortUrls, updateShortUrl, deleteShortUrl } from '../api/shortUrl.api.js';
import { formatDate, getDomainFavicon } from '../utils/formatters.js';

function LinkFavicon({ url, shortUrl }) {
  const [imgFailed, setImgFailed] = useState(false);
  const faviconUrl = url ? getDomainFavicon(url) : '';
  const initial = ((shortUrl || 'L').replace(/^https?:\/\//, '').charAt(0) || 'L').toUpperCase();

  return (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-slate-50">
      {faviconUrl && !imgFailed ? (
        <img
          src={faviconUrl}
          alt="Logo"
          className="h-4 w-4 object-contain"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-xs font-semibold text-blue-600">
          {initial}
        </span>
      )}
    </div>
  );
}

function LinkActionMenu({
  item,
  isOpen,
  onToggle,
  onClose,
  onEdit,
  onShowQr,
  onDuplicate,
  onMove,
  onArchive,
  onShare,
  onDelete,
  placement = 'bottom',
}) {
  const menuPosition = placement === 'top' ? 'bottom-8 right-0' : 'right-0 top-10';

  return (
    <div className="relative">
      <button
        type="button"
        onClick={onToggle}
        aria-label="Link actions"
        className="cursor-pointer rounded-full border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
          <path d="M12 6a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm0 7.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm0 7.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3z" />
        </svg>
      </button>

      {isOpen ? (
        <>
          <div className="fixed inset-0 z-30 bg-transparent" onClick={onClose} />
          <div className={`scrollbar-thin absolute ${menuPosition} z-40 max-h-40 w-48 overflow-y-auto rounded-xl border border-slate-200 bg-white py-1.5 shadow-xl`}>
            <ul>
              <li>
                <button type="button" onClick={() => onEdit(item)} className="w-full px-3.5 py-2 text-left text-sm font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-slate-900">
                  Edit
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onShowQr(item)} className="w-full px-3.5 py-2 text-left text-sm font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-slate-900">
                  QR Code
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onDuplicate(item)} className="w-full px-3.5 py-2 text-left text-sm font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-slate-900">
                  Duplicate
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onMove(item)} className="w-full px-3.5 py-2 text-left text-sm font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-slate-900">
                  Move
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onArchive(item)} className="w-full px-3.5 py-2 text-left text-sm font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-slate-900">
                  Archive
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onShare(item)} className="w-full px-3.5 py-2 text-left text-sm font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-slate-900">
                  Share
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onDelete(item)} className="w-full px-3.5 py-2 text-left text-sm font-semibold text-rose-600 transition hover:bg-slate-50 hover:text-rose-700">
                  Delete
                </button>
              </li>
            </ul>
          </div>
        </>
      ) : null}
    </div>
  );
}

function NewLinkModal({ urlData, onClose }) {
  if (!urlData) return null;
  const isNew = urlData.isNew !== false;
  const themeBg = isNew ? 'bg-emerald-50/80' : 'bg-blue-50/80';
  const themeIconContainer = isNew ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600';
  const themeSubtitleText = isNew ? 'text-emerald-700' : 'text-blue-700';
  const themeBackButton = isNew
    ? 'bg-emerald-100/70 text-emerald-800 hover:bg-emerald-200/90'
    : 'bg-blue-100/70 text-blue-800 hover:bg-blue-200/90';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-slate-100 bg-white text-center shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className={`absolute left-4 top-4 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full shadow-sm transition-all hover:scale-105 active:scale-95 ${themeBackButton}`}
          title="Go back"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="h-4 w-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
          </svg>
        </button>

        <div className={`px-6 py-6 transition-colors duration-200 ${themeBg}`}>
          <div className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full transition-colors duration-200 ${themeIconContainer}`}>
            {isNew ? (
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="h-6 w-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-6 w-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 3.75 9.375v-4.5ZM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 0 1-1.125-1.125v-4.5ZM13.5 15.75a.75.75 0 0 1 .75-.75h2.25a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-.75.75h-2.25a.75.75 0 0 1-.75-.75v-2.25Zm0-10.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 13.5 9.375v-4.5Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12h.008v.008H15V12Zm3 0h.008v.008H18V12Zm-3 3h.008v.008H15V15Zm6-3h.008v.008H21V12Zm-3 3h.008v.008H18V15Zm3 3h.008v.008H21V18Zm-3 3h.008v.008H18V21Zm-3-3h.008v.008H15V18ZM12 12h.008v.008H12V12Z" />
              </svg>
            )}
          </div>
          <h2 className="text-xl font-bold text-slate-900">{isNew ? 'Link created!' : 'QR Code'}</h2>
          <p className={`mt-2 text-sm font-medium transition-colors duration-200 ${themeSubtitleText}`}>
            {isNew ? 'Short URL successfully copied to clipboard' : 'Scan to instantly access your link'}
          </p>
        </div>

        <div className="p-6">
          {urlData.qr && (
            <div className="mb-5 flex flex-col items-center">
              <img src={urlData.qr} alt="QR Code" className="h-40 w-40 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm" />
              <div className="mt-2 text-xs font-semibold text-slate-500">Real-time QR Code generated</div>
            </div>
          )}

          <div className="mb-6 truncate rounded-xl border border-slate-100 bg-slate-50 px-4 py-3.5 text-sm font-bold text-blue-600">
            <a href={urlData.url} target="_blank" rel="noreferrer" className="hover:underline">
              {urlData.url}
            </a>
          </div>

          <button type="button" onClick={onClose} className="w-full rounded-full bg-slate-900 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-black">
            Got it, thanks!
          </button>
        </div>
      </div>
    </div>
  );
}

function ShareIcon({ children }) {
  return (
    <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50">
      {children}
    </span>
  );
}

const buildShareLinks = (url) => [
  {
    label: 'WhatsApp',
    href: `https://wa.me/?text=${encodeURIComponent(url)}`,
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
        <path d="M12.04 2C6.58 2 2.14 6.39 2.14 11.79c0 1.9.55 3.74 1.58 5.33L2 22l5.12-1.66a9.83 9.83 0 0 0 4.92 1.31h.01c5.45 0 9.88-4.39 9.88-9.79C21.93 6.39 17.49 2 12.04 2zm5.78 13.83c-.24.68-1.4 1.27-1.9 1.35-.49.08-1.12.11-1.81-.11-.42-.13-.96-.31-1.65-.61-2.89-1.25-4.77-4.17-4.91-4.36-.14-.19-1.18-1.56-1.18-2.98 0-1.41.74-2.1 1-2.38.25-.28.55-.35.73-.35.18 0 .37.01.53.01.17 0 .39-.07.61.47.24.58.82 1.99.89 2.13.07.14.11.31.02.5-.09.19-.13.31-.26.48-.14.17-.27.38-.39.51-.13.14-.27.29-.11.58.16.29.72 1.17 1.55 1.9 1.07.95 1.97 1.25 2.26 1.39.29.14.46.12.63-.07.17-.19.72-.84.92-1.13.2-.3.4-.25.67-.15.28.1 1.74.82 2.04.97.3.14.5.21.58.33.08.12.08.7-.16 1.38z" />
      </svg>
    ),
  },
  {
    label: 'X',
    href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent('Check out this link')}`,
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
        <path d="M18.901 1.153h3.68l-8.04 9.19 9.46 12.504h-7.41l-5.8-7.584-6.64 7.584H.47l8.6-9.83L0 1.153h7.59l5.24 6.95 6.07-6.95zm-1.29 19.61h2.04L6.48 3.243H4.29l13.32 17.52z" />
      </svg>
    ),
  },
  {
    label: 'Facebook',
    href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
        <path d="M22 12.07C22 6.48 17.52 2 11.93 2S2 6.48 2 12.07C2 17.12 5.66 21.29 10.42 22v-7.03H7.9v-2.9h2.52V9.84c0-2.49 1.48-3.86 3.74-3.86 1.08 0 2.21.19 2.21.19v2.43h-1.24c-1.22 0-1.6.76-1.6 1.54v1.96h2.72l-.44 2.9h-2.28V22C18.34 21.29 22 17.12 22 12.07z" />
      </svg>
    ),
  },
  {
    label: 'LinkedIn',
    href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
        <path d="M4.98 3.5C4.98 4.88 3.89 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1 4.98 2.12 4.98 3.5zM.2 8.33H4.8V24H.2V8.33zM8.67 8.33h4.41v2.14h.06c.61-1.16 2.11-2.38 4.35-2.38 4.65 0 5.51 3.06 5.51 7.04V24h-4.6v-7.67c0-1.83-.03-4.18-2.55-4.18-2.56 0-2.95 2-2.95 4.05V24h-4.6V8.33z" />
      </svg>
    ),
  },
  {
    label: 'Email',
    href: `mailto:?subject=${encodeURIComponent('Shared Hoopit link')}&body=${encodeURIComponent(url)}`,
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-5 w-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25H4.5a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5H4.5A2.25 2.25 0 0 0 2.25 6.75m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.92l-7.243 4.627a2.25 2.25 0 0 1-2.395 0L3.32 8.913a2.25 2.25 0 0 1-1.07-1.92V6.75" />
      </svg>
    ),
  },
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast, hideToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [urls, setUrls] = useState([]);
  const [drafts, setDrafts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showNewLinkModal, setShowNewLinkModal] = useState(() => Boolean(location.state?.newLink));
  const [newLinkData, setNewLinkData] = useState(() =>
    location.state?.newLink
      ? { url: location.state.newLink, qr: location.state.newQr, isNew: true }
      : null
  );
  const [openMenuId, setOpenMenuId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteVerifyText, setDeleteVerifyText] = useState('');

  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const [archiveTarget, setArchiveTarget] = useState(null);

  const [showShareModal, setShowShareModal] = useState(false);
  const [shareTarget, setShareTarget] = useState(null);

  const [showMoveModal, setShowMoveModal] = useState(false);
  const [moveTarget, setMoveTarget] = useState(null);
  const [moveFolderName, setMoveFolderName] = useState('');

  const [isArchiving, setIsArchiving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isMoving, setIsMoving] = useState(false);

  const [activeTab, setActiveTab] = useState('links');
  const [layoutMode, setLayoutMode] = useState('cards');
  const [orderBy, setOrderBy] = useState('createdAt');
  const [showDisplayPopover, setShowDisplayPopover] = useState(false);
  const [showFilterPopover, setShowFilterPopover] = useState(false);
  const [filterFolder, setFilterFolder] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [reloading, setReloading] = useState(false);

  const reloadData = async () => {
    setReloading(true);
    try {
      const urlsRes = await getMyShortUrls();
      setUrls(urlsRes?.urls || []);
      setDrafts(urlsRes?.drafts || []);
      showToast('Links reloaded successfully!', 'success');
    } catch {
      showToast('Failed to reload links.', 'error');
    } finally {
      setReloading(false);
    }
  };

  useEffect(() => {
    if (location.state?.newLink) {
      showToast('Short link created successfully!', 'success');
      navigate('/dashboard', { replace: true, state: {} });
    } else if (location.state?.draftSaved) {
      showToast('Draft saved successfully!', 'success');
      navigate('/dashboard', { replace: true, state: {} });
    } else if (location.state?.updated) {
      showToast('Link updated successfully!', 'success');
      navigate('/dashboard', { replace: true, state: {} });
    }
  }, [location.state, navigate, showToast]);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      setLoading(true);
      setPageError('');

      try {
        const urlsRes = await getMyShortUrls();
        if (!mounted) return;
        setUrls(urlsRes?.urls || []);
        setDrafts(urlsRes?.drafts || []);
      } catch {
        if (!mounted) return;
        setPageError('Failed to fetch dashboard data. Please try again.');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [location.key]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.key === 'c' || e.key === 'C') && !e.ctrlKey && !e.altKey && !e.metaKey && !e.shiftKey) {
        const activeEl = document.activeElement;
        const isTyping =
          activeEl &&
          (activeEl.tagName === 'INPUT' ||
            activeEl.tagName === 'TEXTAREA' ||
            activeEl.tagName === 'SELECT' ||
            activeEl.isContentEditable);

        if (!isTyping) {
          e.preventDefault();
          navigate('/create');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);

  const copy = async (val) => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(val);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = val;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'absolute';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand('copy');
        document.body.removeChild(textarea);
        if (!copied) throw new Error('Copy failed');
      }

      showToast('Link copied to clipboard!', 'copy');
      return true;
    } catch (err) {
      showToast(err?.message || 'Copy failed', 'error');
      return false;
    }
  };

  const canUseNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleNativeShare = async (url) => {
    if (canUseNativeShare) {
      await navigator.share({
        title: 'Hoopit link',
        text: 'Check out this link',
        url,
      });
      showToast('Share sheet opened', 'share');
      return;
    }
    copy(url);
  };

  const menuHandlers = {
    onEdit: (item) => {
      setOpenMenuId(null);
      navigate('/create', { state: { prefill: item, edit: true } });
    },
    onShowQr: (item) => {
      setOpenMenuId(null);
      setNewLinkData({ url: item.shortUrl, qr: item.qrCodeUrl, isNew: false });
      setShowNewLinkModal(true);
    },
    onDuplicate: (item) => {
      setOpenMenuId(null);
      navigate('/create', {
        state: {
          prefill: { destination: item.originalUrl, title: item.title, description: item.description },
          duplicate: true,
        },
      });
    },
    onMove: (item) => {
      setOpenMenuId(null);
      setMoveTarget(item);
      setMoveFolderName(item.folder || '');
      setShowMoveModal(true);
    },
    onArchive: (item) => {
      setOpenMenuId(null);
      setArchiveTarget(item);
      setShowArchiveModal(true);
    },
    onShare: (item) => {
      setOpenMenuId(null);
      setShareTarget(item);
      setShowShareModal(true);
    },
    onDelete: (item) => {
      setOpenMenuId(null);
      setDeleteTarget(item);
      setDeleteVerifyText('');
      setShowDeleteModal(true);
    },
  };

  const filteredUrls = urls
    .filter((item) => {
      const term = searchTerm.toLowerCase();
      const matchesSearch =
        item.shortUrl.toLowerCase().includes(term) ||
        item.originalUrl.toLowerCase().includes(term) ||
        (item.title && item.title.toLowerCase().includes(term));

      const matchesFolder = filterFolder
        ? item.folder && item.folder.toLowerCase() === filterFolder.toLowerCase()
        : true;

      return matchesSearch && matchesFolder;
    })
    .sort((a, b) => {
      if (orderBy === 'clicks') {
        return (b.clicks || 0) - (a.clicks || 0);
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

  const totalPages = Math.ceil(filteredUrls.length / 10) || 1;
  const paginatedUrls = filteredUrls.slice((currentPage - 1) * 10, currentPage * 10);

  const linkColumns = [
    {
      key: 'link',
      header: 'Link',
      cellClassName: 'max-w-[290px]',
      render: (item) => (
        <div className="group/link flex items-center gap-2.5">
          <LinkFavicon url={item.originalUrl} shortUrl={item.shortUrl} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <a
                href={item.shortUrl}
                target="_blank"
                rel="noreferrer"
                className="truncate text-[13px] font-medium text-slate-900 transition-colors hover:text-blue-600"
              >
                {item.shortUrl.replace(/^https?:\/\//, '')}
              </a>
              <button
                type="button"
                onClick={() => copy(item.shortUrl)}
                aria-label="Copy short link"
                title="Copy short link"
                className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-slate-400 opacity-0 transition-opacity hover:bg-slate-100 hover:text-slate-700 group-hover/link:opacity-100 focus:opacity-100"
              >
                <Copy className="h-3 w-3" strokeWidth={2} />
              </button>
            </div>
            {item.title ? (
              <p className="truncate text-xs text-slate-500">{item.title}</p>
            ) : null}
          </div>
        </div>
      ),
    },
    {
      key: 'destination',
      header: 'Destination',
      cellClassName: 'max-w-[280px]',
      render: (item) => (
        <div className="min-w-0">
          <a
            href={item.originalUrl}
            target="_blank"
            rel="noreferrer"
            title={item.originalUrl}
            className="block truncate text-xs text-slate-600 transition-colors hover:text-slate-900"
          >
            {item.originalUrl}
          </a>
          {item.description ? (
            <p title={item.description} className="mt-0.5 truncate text-[11px] text-slate-400">
              {item.description}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      key: 'organization',
      header: 'Folder / Tags',
      render: (item) => {
        const tagList = item.tags
          ? item.tags
              .split(',')
              .map((tag) => tag.trim())
              .filter(Boolean)
          : [];

        if (!item.folder && !tagList.length) {
          return <span className="text-xs text-slate-400">—</span>;
        }

        return (
          <div className="flex flex-wrap items-center gap-1.5">
            {item.folder ? (
              <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                {item.folder}
              </span>
            ) : null}
            {tagList.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] font-medium text-slate-600"
              >
                #{tag}
              </span>
            ))}
            {tagList.length > 2 ? (
              <span className="text-[11px] font-medium text-slate-400">+{tagList.length - 2}</span>
            ) : null}
          </div>
        );
      },
    },
    {
      key: 'clicks',
      header: 'Clicks',
      align: 'right',
      render: (item) => {
        const shortCode = item.shortUrl.split('/').pop() || '';
        return (
          <button
            type="button"
            onClick={() => navigate(`/analytics/${shortCode}`)}
            title="View click analytics"
            className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 tabular-nums text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-blue-600"
          >
            <MousePointerClick className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.75} />
            <span>{item.clicks || 0}</span>
          </button>
        );
      },
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (item) => (
        <span className="whitespace-nowrap tabular-nums text-xs text-slate-500">
          {formatDate(item.createdAt)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (item) => {
        const shortCode = item.shortUrl.split('/').pop() || '';
        return (
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => copy(item.shortUrl)}
              aria-label="Copy short link"
              title="Copy short link"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => menuHandlers.onShowQr(item)}
              aria-label="Show QR code"
              title="QR Code"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <QrCode className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => navigate(`/analytics/${shortCode}`)}
              aria-label="View link analytics"
              title="View stats"
              className="inline-flex h-7 cursor-pointer items-center rounded-md px-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-blue-600"
            >
              Stats
            </button>
            <LinkActionMenu
              item={item}
              isOpen={openMenuId === item.id}
              onToggle={() => setOpenMenuId(openMenuId === item.id ? null : item.id)}
              onClose={() => setOpenMenuId(null)}
              placement="bottom"
              {...menuHandlers}
            />
          </div>
        );
      },
    },
  ];

  if (loading) {
    return (
      <AppShell
        title="Links"
        subtitle="Manage short links, custom aliases, and analytics in one place."
        rightSlot={
          <div className="flex animate-pulse flex-wrap items-center gap-3">
            <div className="h-9 w-20 rounded-full bg-slate-200" />
            <div className="h-9 w-24 rounded-full bg-slate-200" />
            <div className="hidden h-9.5 w-60 rounded-full bg-slate-200 sm:block" />
            <div className="h-9.5 w-32 rounded-full bg-slate-200" />
          </div>
        }
      >
        <div className="animate-pulse space-y-6">
          <div className="h-9.5 w-full rounded-full bg-slate-200 sm:hidden" />
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="h-4 w-48 rounded bg-slate-200" />
            <div className="h-7 w-20 rounded-full bg-slate-200" />
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_24px_rgba(0,0,0,0.03)]">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="h-10 w-10 shrink-0 rounded-full bg-slate-200" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4.5 w-3/4 rounded bg-slate-200" />
                      <div className="h-3.5 w-1/2 rounded bg-slate-200" />
                    </div>
                  </div>
                  <div className="h-8 w-8 shrink-0 rounded-full bg-slate-200" />
                </div>
                <div className="h-3.5 w-5/6 rounded bg-slate-200" />
                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                  <div className="h-4 w-24 rounded bg-slate-200" />
                  <div className="h-7 w-24 rounded-full bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Links"
      subtitle="Manage short links, custom aliases, and analytics in one place."
      rightSlot={
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowFilterPopover(!showFilterPopover);
                  setShowDisplayPopover(false);
                }}
                className={`flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                  showFilterPopover || filterFolder
                    ? 'border-slate-300 bg-slate-100 text-slate-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor" className="h-3.5 w-3.5 text-slate-500">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
                </svg>
                <span>{filterFolder ? filterFolder : 'Filter'}</span>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-3 w-3 text-slate-400">
                  <path strokeLinecap="round" strokeLinejoin="round" d={showFilterPopover ? 'M4.5 15.75l7.5-7.5 7.5 7.5' : 'M19.5 8.25l-7.5 7.5-7.5-7.5'} />
                </svg>
              </button>

              {showFilterPopover && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowFilterPopover(false)} />
                  <div className="absolute left-[-16px] top-12 z-50 max-h-[70vh] w-72 overflow-y-auto rounded-3xl border border-slate-200 bg-white p-5 text-left shadow-[0_20px_50px_rgba(0,0,0,0.12)] sm:left-0 sm:w-80">
                    <div className="space-y-4">
                      <div>
                        <div className="mb-2 flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                          <span>Folder</span>
                          {filterFolder && (
                            <button type="button" onClick={() => setFilterFolder('')} className="text-[10px] font-bold lowercase text-blue-600 transition hover:text-blue-800">
                              Clear
                            </button>
                          )}
                        </div>
                        <div className="scrollbar-thin max-h-36 space-y-1 overflow-y-auto pr-1">
                          <button
                            type="button"
                            onClick={() => {
                              setFilterFolder('');
                              setCurrentPage(1);
                            }}
                            className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                              !filterFolder ? 'bg-blue-50/50 text-blue-600' : 'text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-4 w-4 shrink-0 text-slate-400">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.62-3.21a1.875 1.875 0 0 0-2.538 0L8.75 11.25l-1.06-1.06a1.875 1.875 0 0 0-2.538 0L2.25 13.06m19.5 0v7.5A2.25 2.25 0 0 1 19.5 22.8H4.5A2.25 2.25 0 0 1 2.25 20.55v-7.5" />
                              </svg>
                              All Folders
                            </span>
                            <span className="rounded-full bg-slate-100/80 px-2 py-0.5 text-[10px] font-bold text-slate-500">{urls.length}</span>
                          </button>
                          {[...new Set(urls.map((u) => u.folder).filter(Boolean))].map((folder) => {
                            const folderCount = urls.filter((u) => u.folder?.toLowerCase() === folder.toLowerCase()).length;
                            const isSelected = filterFolder === folder;
                            return (
                              <button
                                key={folder}
                                type="button"
                                onClick={() => {
                                  setFilterFolder(isSelected ? '' : folder);
                                  setCurrentPage(1);
                                }}
                                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                                  isSelected ? 'bg-blue-50 text-blue-600' : 'text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                <span className="flex items-center gap-2 truncate pr-2">
                                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={`h-4 w-4 shrink-0 ${isSelected ? 'text-blue-500' : 'text-slate-400'}`}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 13.5h3.86a2.25 2.25 0 0 1 2.008 1.24l.885 1.77a2.25 2.25 0 0 0 2.007 1.24h1.98a2.25 2.25 0 0 0 2.007-1.24l.885-1.77a2.25 2.25 0 0 1 2.007-1.24h3.86m-18 0h18" />
                                  </svg>
                                  <span className="truncate">{folder}</span>
                                </span>
                                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${isSelected ? 'bg-blue-100 text-blue-700' : 'bg-slate-100/80 text-slate-500'}`}>
                                  {folderCount}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {filterFolder ? (
                        <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                          <span className="text-[10px] font-bold text-slate-400">{filteredUrls.length} matches found</span>
                          <button
                            type="button"
                            onClick={() => setFilterFolder('')}
                            className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold text-slate-700 transition hover:bg-slate-200"
                          >
                            Clear
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowDisplayPopover(!showDisplayPopover);
                  setShowFilterPopover(false);
                }}
                className={`relative flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                  showDisplayPopover
                    ? 'border-slate-300 bg-slate-100 text-slate-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor" className="h-3.5 w-3.5 text-slate-500">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 13.5V3.75m0 9.75a1.5 1.5 0 0 1 0 3m0-3a1.5 1.5 0 0 0 0 3m0 0V21m6-8.25V3.75m0 9.75a1.5 1.5 0 0 1 0 3m0-3a1.5 1.5 0 0 0 0 3m0 0V21m6-12V3.75m0 5.25a1.5 1.5 0 0 1 0 3m0-3a1.5 1.5 0 0 0 0 3m0 0V21" />
                </svg>
                Display
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-3 w-3 text-slate-400">
                  <path strokeLinecap="round" strokeLinejoin="round" d={showDisplayPopover ? 'M4.5 15.75l7.5-7.5 7.5 7.5' : 'M19.5 8.25l-7.5 7.5-7.5-7.5'} />
                </svg>
              </button>

              {showDisplayPopover && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowDisplayPopover(false)} />
                  <div className="absolute right-[-16px] top-12 z-50 w-72 rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:right-0 sm:w-80">
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setLayoutMode('cards');
                            setCurrentPage(1);
                          }}
                          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border p-4 text-center transition-all ${
                            layoutMode === 'cards'
                              ? 'border-slate-300 bg-slate-50/80 font-bold text-slate-900'
                              : 'border-slate-100 bg-white text-slate-500 hover:bg-slate-50'
                          }`}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-5 w-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V18ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25A2.25 2.25 0 0 1 13.5 8.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
                          </svg>
                          <span className="text-xs">Cards</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setLayoutMode('rows');
                            setCurrentPage(1);
                          }}
                          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border p-4 text-center transition-all ${
                            layoutMode === 'rows'
                              ? 'border-slate-300 bg-slate-50/80 font-bold text-slate-900'
                              : 'border-slate-100 bg-white text-slate-500 hover:bg-slate-50'
                          }`}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-5 w-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-3.75 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                          </svg>
                          <span className="text-xs">Rows</span>
                        </button>
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-medium text-slate-700">
                        <span className="flex items-center gap-2">
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-4.5 w-4.5 text-slate-400">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 7.5 7.5 3m0 0L12 7.5M7.5 3v13.5m13.5 0L16.5 21m0 0L12 16.5m4.5 4.5V7.5" />
                          </svg>
                          Ordering
                        </span>
                        <div className="flex gap-1 rounded-full border border-slate-200/40 bg-slate-100 p-1">
                          <button
                            type="button"
                            onClick={() => {
                              setOrderBy('createdAt');
                              setCurrentPage(1);
                            }}
                            className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-bold transition-all duration-150 ${
                              orderBy === 'createdAt' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                            }`}
                          >
                            Date
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOrderBy('clicks');
                              setCurrentPage(1);
                            }}
                            className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-bold transition-all duration-150 ${
                              orderBy === 'clicks' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                            }`}
                          >
                            Clicks
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="relative">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15z" />
            </svg>
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search short links or URLs..."
              className="h-9 w-64 rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-slate-400 sm:w-72"
            />
          </div>
          <button
            type="button"
            onClick={() => navigate('/create')}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-3.5 text-xs font-medium text-white transition-colors hover:bg-blue-700"
          >
            Create link
            <kbd className="hidden rounded bg-blue-500/80 px-1.5 py-0.5 font-mono text-[10px] font-medium text-white sm:inline-block">C</kbd>
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {pageError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {pageError}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setActiveTab('links')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'links'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>All Links</span>
              <span className="tabular-nums text-[11px] text-slate-500">({filteredUrls.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('drafts')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'drafts'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>Drafts</span>
              <span className="tabular-nums text-[11px] text-slate-500">({drafts.length})</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            {activeTab === 'links' ? (
              <span className="tabular-nums text-xs text-slate-500">
                Showing {filteredUrls.length ? (currentPage - 1) * 10 + 1 : 0}–{Math.min(currentPage * 10, filteredUrls.length)} of {filteredUrls.length} links
              </span>
            ) : (
              <span className="tabular-nums text-xs text-slate-500">{drafts.length} saved drafts</span>
            )}
            <button
              type="button"
              onClick={reloadData}
              disabled={reloading}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
              title="Reload links"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className={`h-3.5 w-3.5 text-slate-500 ${reloading ? 'animate-spin' : ''}`}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
              </svg>
              <span>Reload</span>
            </button>
          </div>
        </div>

        {activeTab === 'drafts' ? (
          <div className="rounded-3xl border border-amber-200/60 bg-amber-50/20 p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="h-3.5 w-3.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.83 20.013a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                  </svg>
                </span>
                <h3 className="text-sm font-bold text-slate-800">Saved Drafts ({drafts.length})</h3>
              </div>
              <span className="rounded-full bg-amber-100/50 px-2.5 py-0.5 text-[10px] font-bold text-amber-600/90">
                Saved to your account
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {drafts.map((draft) => (
                <div key={draft.id} className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300 hover:shadow-md">
                  <div>
                    <div className="truncate pr-6 font-bold text-slate-900">{draft.title || 'Untitled Draft'}</div>
                    <div className="mt-1 truncate text-xs font-semibold text-blue-600">{draft.destination}</div>
                    {draft.alias && <div className="mt-1 text-[10px] font-bold text-slate-400">Alias: {draft.alias}</div>}
                    <div className="mt-2 line-clamp-2 text-xs font-medium text-slate-500">
                      {draft.description || 'No description added yet.'}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-[10px] font-semibold text-slate-400">Saved {formatDate(draft.updatedAt)}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await deleteShortUrl(draft.id);
                            const refreshed = await getMyShortUrls();
                            setUrls(refreshed?.urls || []);
                            setDrafts(refreshed?.drafts || []);
                            showToast('Draft deleted', 'info');
                          } catch {
                            showToast('Failed to delete draft', 'error');
                          }
                        }}
                        className="rounded-full p-1.5 text-rose-500 transition hover:bg-rose-50 hover:text-rose-600"
                        title="Delete draft"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-4 w-4">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.34 6.6m-4.78 0L9 9m4.77-3.07 1.91.55c.51.15.86.61.86 1.15v.377m-15.318 0 1.353 13.622a2.25 2.25 0 0 0 2.25 2.25h9.081a2.25 2.25 0 0 0 2.25-2.25L18.735 7.697m-15.318 0 .524-5.23c.041-.41.385-.72.793-.72h6.815c.408 0 .752.31.793.72l.524 5.23m-9.25 0h12.5" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('/create', { state: { prefill: draft } })}
                        className="rounded-full bg-blue-50 px-3.5 py-1.5 text-[10px] font-bold text-blue-600 transition hover:bg-blue-100"
                      >
                        Resume
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {activeTab === 'links' ? (
        <div
          className={
            layoutMode === 'cards'
              ? `grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3 ${filteredUrls.length ? 'pb-72' : ''}`
              : `${filteredUrls.length ? 'pb-72' : ''}`
          }
        >
          {filteredUrls.length ? (
            layoutMode === 'rows' ? (
              <DataTable columns={linkColumns} rows={paginatedUrls} rowKey="id" />
            ) : (
            paginatedUrls.map((item) => {
              const shortCode = item.shortUrl.split('/').pop() || '';

              return (
                <div
                  key={item.id}
                  className="relative flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300/80 hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)]"
                >
                  <div className="absolute right-5 top-5 z-10 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-2 text-slate-500 shadow-sm" title="Clicks">
                      <MousePointerClick className="h-4 w-4" strokeWidth={1.9} />
                      <span className="text-[11px] font-bold leading-none text-slate-700">{item.clicks || 0}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => copy(item.shortUrl)}
                      aria-label="Copy short link"
                      className="shrink-0 cursor-pointer rounded-full border border-slate-200 bg-white p-2 text-slate-500 shadow-sm transition hover:bg-slate-50 hover:text-slate-800"
                    >
                      <Copy className="h-4 w-4" strokeWidth={1.9} />
                    </button>
                    <button
                      type="button"
                      onClick={() => menuHandlers.onShowQr(item)}
                      aria-label="Show QR code"
                      className="shrink-0 cursor-pointer rounded-full border border-slate-200 bg-white p-2 text-slate-500 shadow-sm transition hover:bg-slate-50 hover:text-slate-800"
                    >
                      <QrCode className="h-4 w-4" strokeWidth={1.9} />
                    </button>
                  </div>

                  <div className="flex w-full min-w-0 flex-col items-start gap-3">
                    <div className="flex w-full items-center justify-between">
                      <LinkFavicon url={item.originalUrl} shortUrl={item.shortUrl} variant="card" />
                    </div>

                    <div className="mt-1 w-full min-w-0">
                      {item.title && (
                        <div className="mb-1 w-full truncate text-[10px] font-bold uppercase tracking-wide text-slate-400">
                          {item.title}
                        </div>
                      )}

                      <div className="mt-0.5 flex w-full items-center gap-2">
                        <a href={item.shortUrl} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate pr-24 text-base font-bold text-slate-900 transition hover:text-blue-600">
                          {item.shortUrl.replace(/^https?:\/\//, '')}
                        </a>
                      </div>

                      <div className="mt-1.5 w-full truncate text-xs font-semibold text-slate-500">↳ {item.originalUrl}</div>
                      {item.description && (
                        <div className="mt-2 line-clamp-2 min-h-[2rem] w-full text-xs font-medium text-slate-400">
                          {item.description}
                        </div>
                      )}
                      {item.tags && (
                        <div className="mt-3 flex flex-wrap gap-1">
                          {item.tags.split(',').map((t, idx) => (
                            <span key={idx} className="rounded-full border border-blue-100/60 bg-blue-50/50 px-2 py-0.5 text-[9px] font-bold text-[#2563EB]">
                              #{t.trim()}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex w-full items-start justify-between gap-3 border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={() => navigate(`/analytics/${shortCode}`)}
                      className="flex cursor-pointer items-center gap-1 text-xs font-bold text-[#2563EB] hover:text-blue-700 hover:underline"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="h-3.5 w-3.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 3v18h18" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M7 14l3-3 3 2 4-5" />
                      </svg>
                      View Stats
                    </button>

                    <LinkActionMenu
                      item={item}
                      isOpen={openMenuId === item.id}
                      onToggle={() => setOpenMenuId(openMenuId === item.id ? null : item.id)}
                      onClose={() => setOpenMenuId(null)}
                      placement="top"
                      {...menuHandlers}
                    />
                  </div>
                </div>
              );
            })
            )
          ) : (
            <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-sm">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-50 text-slate-400">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-7 w-7">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
                </svg>
              </div>
              <p className="text-xl font-bold text-slate-900">No links found</p>
              <p className="mt-2 text-sm font-medium text-slate-500">Create your first short link to populate this view.</p>
              <button type="button" onClick={() => navigate('/create')} className="mt-5 rounded-full bg-[#2563EB] px-6 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-[#1d4ed8] hover:shadow-lg">
                Create link
              </button>
            </div>
          )}
        </div>
        ) : null}

        {activeTab === 'links' && totalPages > 1 && (
          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-600 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 shadow-sm transition hover:bg-slate-50 active:scale-95 disabled:pointer-events-none disabled:opacity-50"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-3.5 w-3.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
              Previous
            </button>

            <span className="text-xs font-bold text-slate-500">
              Page <span className="text-slate-800">{currentPage}</span> of <span className="text-slate-800">{totalPages}</span>
            </span>

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 shadow-sm transition hover:bg-slate-50 active:scale-95 disabled:pointer-events-none disabled:opacity-50"
            >
              Next
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-3.5 w-3.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </button>
          </div>
        )}
      </div>

      {showNewLinkModal ? <NewLinkModal urlData={newLinkData} onClose={() => setShowNewLinkModal(false)} /> : null}

      <ConfirmModal
        open={Boolean(showMoveModal && moveTarget)}
        title="Move link"
        loading={isMoving}
        onCancel={() => setShowMoveModal(false)}
        onConfirm={async () => {
          try {
            setIsMoving(true);
            await updateShortUrl(moveTarget.id, { folder: moveFolderName });
            const refreshed = await getMyShortUrls();
            setUrls(refreshed?.urls || []);
            setShowMoveModal(false);
            showToast('Link moved successfully!', 'folder');
          } catch (err) {
            showToast(err?.response?.data?.message || err?.message || 'Move failed', 'error');
          } finally {
            setIsMoving(false);
          }
        }}
        confirmLabel="Move"
      >
        <div className="mb-3 text-sm text-slate-700">
          Move <strong className="text-slate-900">{moveTarget?.shortUrl}</strong> to a folder.
        </div>
        <input
          value={moveFolderName}
          onChange={(e) => setMoveFolderName(e.target.value)}
          className="w-full rounded-lg border px-3 py-2"
          placeholder="Folder name"
        />
      </ConfirmModal>

      <ConfirmModal
        open={Boolean(showArchiveModal && archiveTarget)}
        title="Archive link"
        loading={isArchiving}
        onCancel={() => setShowArchiveModal(false)}
        onConfirm={async () => {
          try {
            setIsArchiving(true);
            await updateShortUrl(archiveTarget.id, { archived: true });
            const refreshed = await getMyShortUrls();
            setUrls(refreshed?.urls || []);
            setShowArchiveModal(false);
            showToast('Successfully archived link!', 'archive', {
              actionLabel: 'Undo',
              onAction: async () => {
                try {
                  await updateShortUrl(archiveTarget.id, { archived: false });
                  const refreshed2 = await getMyShortUrls();
                  setUrls(refreshed2?.urls || []);
                  hideToast();
                } catch {
                  // ignore undo error
                }
              },
            });
          } catch (err) {
            showToast(err?.response?.data?.message || err?.message || 'Archive failed', 'error');
          } finally {
            setIsArchiving(false);
          }
        }}
        confirmLabel="Archive"
      >
        <div className="mb-3 text-sm text-slate-700">
          Are you sure you want to archive <strong className="text-slate-900">{archiveTarget?.shortUrl}</strong>?
        </div>
      </ConfirmModal>

      {showShareModal && shareTarget ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm overflow-hidden rounded-3xl border border-slate-100 bg-white text-left shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h3 className="text-lg font-bold text-slate-900">Share</h3>
              <button
                type="button"
                onClick={() => setShowShareModal(false)}
                className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close share dialog"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-4.5 w-4.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="px-5 py-5">
              <div className="mb-4 flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <span className="max-w-45 truncate text-sm font-semibold text-slate-600">{shareTarget.shortUrl}</span>
                <button
                  type="button"
                  onClick={async () => {
                    const success = await copy(shareTarget.shortUrl);
                    if (success) setShowShareModal(false);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 text-sm font-bold text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50"
                  aria-label="Copy link"
                  title="Copy link"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-4.5 w-4.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v2.25a2.25 2.25 0 0 1-2.25 2.25H6.75a2.25 2.25 0 0 1-2.25-2.25V8.25a2.25 2.25 0 0 1 2.25-2.25H9m6.75 6v-6a2.25 2.25 0 0 0-2.25-2.25h-6a2.25 2.25 0 0 0-2.25 2.25v6a2.25 2.25 0 0 0 2.25 2.25h6a2.25 2.25 0 0 0 2.25-2.25z" />
                  </svg>
                  <span className="sr-only">Copy</span>
                </button>
              </div>
              <div className="grid grid-cols-4 gap-3">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await handleNativeShare(shareTarget.shortUrl);
                    } catch (err) {
                      showToast(err?.message || 'Sharing failed', 'error');
                    }
                  }}
                  className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-4 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                  aria-label="Share on device"
                  title="Share on device"
                >
                  <ShareIcon>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-5 w-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 12.75 3.75 15 6 17.25M6 12.75V7.5A2.25 2.25 0 0 1 8.25 5.25h7.5A2.25 2.25 0 0 1 18 7.5v5.25M6 12.75h12M18 12.75 20.25 15 18 17.25" />
                    </svg>
                  </ShareIcon>
                  <span className="sr-only">Share on device</span>
                </button>
                {buildShareLinks(shareTarget.shortUrl).map((platform) => (
                  <a
                    key={platform.label}
                    href={platform.href}
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-4 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                    aria-label={platform.label}
                    title={platform.label}
                  >
                    <ShareIcon>{platform.icon}</ShareIcon>
                    <span className="sr-only">{platform.label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmModal
        open={Boolean(showDeleteModal && deleteTarget)}
        title="Delete link"
        loading={isDeleting}
        onCancel={() => setShowDeleteModal(false)}
        onConfirm={async () => {
          try {
            if ((deleteVerifyText || '').trim() !== (deleteTarget.shortUrl || '').trim()) {
              showToast('Please type the exact short link to confirm deletion.', 'error');
              return;
            }
            setIsDeleting(true);
            await deleteShortUrl(deleteTarget.id);
            const refreshed = await getMyShortUrls();
            setUrls(refreshed?.urls || []);
            setShowDeleteModal(false);
            showToast('Link deleted successfully', 'delete');
          } catch (err) {
            showToast(err?.response?.data?.message || err?.message || 'Delete failed', 'error');
          } finally {
            setIsDeleting(false);
          }
        }}
        confirmLabel="Delete"
        danger
        disabled={!deleteVerifyText || deleteVerifyText.trim() !== (deleteTarget?.shortUrl || '').trim()}
      >
        <div className="mb-3 text-sm text-slate-700">
          Deleting this link will remove all analytics. This action cannot be undone.
        </div>
        <div className="mb-3 rounded-md border bg-slate-50 p-3 text-sm">
          {deleteTarget?.shortUrl}
          <div className="text-xs text-slate-400">{deleteTarget?.originalUrl}</div>
        </div>
        <div className="mb-2 text-sm text-slate-700">
          To verify, type <strong className="text-slate-900">{deleteTarget?.shortUrl}</strong> below
        </div>
        <input
          value={deleteVerifyText}
          onChange={(e) => setDeleteVerifyText(e.target.value)}
          className="w-full rounded-lg border px-3 py-2"
          placeholder="Type the full short link to confirm"
        />
      </ConfirmModal>
    </AppShell>
  );
}
