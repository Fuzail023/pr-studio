'use client';

import { useEffect, useState, type FormEvent } from 'react';
import {
  Bell,
  Check,
  FileText,
  Film,
  ImagePlus,
  Languages,
  Loader2,
  Pencil,
  Plus,
  PlusCircle,
  Subtitles,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

type Drama = { id: number; title: string; slug: string; image_url?: string | null };
type Sub = {
  id: number; drama_id?: number; season: number; episode: number; lang: string;
  file_path: string; image_url?: string | null; dramas: { title: string } | null;
};

const fieldClass =
  'w-full rounded-xl border border-white/10 bg-[#0b0b11] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 transition-all focus:border-amber-400/50 focus:ring-2 focus:ring-amber-400/20 focus:outline-none';

function slugify(title: string) {
  return title.toLowerCase().replace(/ı/g, 'i').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

async function compress(file: File) {
  const img = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1280 / img.width);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context unavailable');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Image compress fail ho gaya'))),
        'image/webp',
        0.75
      )
    );
  } finally {
    img.close();
  }
}

async function uploadImage(file: File, folder: string, namePrefix: string) {
  if (!file.type.startsWith('image/')) {
    return { url: null, error: 'Sirf image file upload karen' };
  }
  if (file.size > 2 * 1024 * 1024) {
    return { url: null, error: 'Image 2 MB se bari hai' };
  }
  let blob: Blob;
  try {
    blob = await compress(file);
  } catch (err) {
    return {
      url: null,
      error: err instanceof Error ? err.message : 'Image compress fail ho gaya',
    };
  }
  const ext = blob.type.split('/')[1] || 'webp';
  const path = `${folder}/${namePrefix}-${Date.now()}.${ext}`;
  const up = await supabase.storage.from('subs')
    .upload(path, blob, { contentType: blob.type, cacheControl: '31536000' });
  if (up.error) return { url: null, error: up.error.message };
  const { data } = supabase.storage.from('subs').getPublicUrl(path);
  return { url: data.publicUrl, error: null };
}

export default function AdminPanel() {
  const [dramas, setDramas] = useState<Drama[]>([]);
  const [subs, setSubs] = useState<Sub[]>([]);
  const [title, setTitle] = useState('');
  const [dramaImage, setDramaImage] = useState<File | null>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  // Drama edit state
  const [editingDramaId, setEditingDramaId] = useState<number | null>(null);
  const [editDramaTitle, setEditDramaTitle] = useState('');
  const [editDramaImage, setEditDramaImage] = useState<File | null>(null);

  // Subtitle edit state
  const [editingSubId, setEditingSubId] = useState<number | null>(null);
  const [editSeason, setEditSeason] = useState('1');
  const [editEpisode, setEditEpisode] = useState('1');
  const [editLang, setEditLang] = useState('ur');
  const [editSubFile, setEditSubFile] = useState<File | null>(null);
  const [epImage, setEpImage] = useState<File | null>(null);
  const [editEpImage, setEditEpImage] = useState<File | null>(null);

  async function load() {
    const d = await supabase.from('dramas').select('*').order('title');
    const s = await supabase.from('subtitles')
      .select('*, dramas(title)')
      .order('id', { ascending: false });
    if (d.error || s.error) setMsg((d.error || s.error)!.message);
    setDramas((d.data ?? []) as Drama[]);
    setSubs((s.data ?? []) as unknown as Sub[]);
  }

  useEffect(() => {
    void load();
  }, []);

  async function addDrama(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const slug = slugify(title);
    if (!slug) return setMsg('Title English huroof main likhen');

    setBusy(true);
    let imageUrl: string | null = null;
    if (dramaImage) {
      const uploaded = await uploadImage(dramaImage, 'covers', slug);
      if (uploaded.error) {
        setBusy(false);
        return setMsg(uploaded.error);
      }
      imageUrl = uploaded.url;
    }

    const payload: { title: string; slug: string; image_url?: string } = {
      title: title.trim(),
      slug,
    };
    if (imageUrl) payload.image_url = imageUrl;

    const { error } = await supabase.from('dramas').insert(payload);
    setBusy(false);
    if (error) return setMsg(error.message);
    setTitle('');
    setDramaImage(null);
    form.reset();
    setMsg('Drama add ho gaya');
    load();
  }

  function startEditDrama(drama: Drama) {
    setEditingDramaId(drama.id);
    setEditDramaTitle(drama.title);
    setEditDramaImage(null);
  }

  async function saveDramaEdit(drama: Drama) {
    const slug = slugify(editDramaTitle);
    if (!slug) return setMsg('Title English huroof main likhen');

    setBusy(true);
    const updates: { title: string; slug: string; image_url?: string } = {
      title: editDramaTitle.trim(),
      slug,
    };

    if (editDramaImage) {
      const uploaded = await uploadImage(editDramaImage, 'covers', slug);
      if (uploaded.error) {
        setBusy(false);
        return setMsg(uploaded.error);
      }
      if (uploaded.url) updates.image_url = uploaded.url;
    }

    const { error } = await supabase.from('dramas').update(updates).eq('id', drama.id);
    setBusy(false);
    if (error) return setMsg(error.message);
    setEditingDramaId(null);
    setEditDramaImage(null);
    setMsg('Drama update ho gaya');
    load();
  }

  async function removeDrama(drama: Drama) {
    if (!window.confirm(`"${drama.title}" delete karna hai?`)) return;
    setBusy(true);
    const { error } = await supabase.from('dramas').delete().eq('id', drama.id);
    setBusy(false);
    setMsg(error ? error.message : 'Drama delete ho gaya');
    load();
  }

  async function upload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const file = f.get('file') as File;
    const drama = dramas.find((d) => d.id === Number(f.get('drama')));
    const season = Number(f.get('season'));
    const episode = Number(f.get('episode'));
    const lang = String(f.get('lang'));

    if (!drama) return setMsg('Drama select karen');
    if (!file.name.toLowerCase().endsWith('.srt')) return setMsg('Sirf .srt file');
    if (file.size > 1024 * 1024) return setMsg('File 1 MB se bari hai');
    try {
      new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
    } catch {
      return setMsg('File ko UTF-8 main save karke dobara upload karen');
    }

    setBusy(true);
    let epImageUrl: string | null = null;
    if (epImage) {
      const uploadedImg = await uploadImage(epImage, 'episodes', `${drama.slug}-s${season}e${episode}`);
      if (uploadedImg.error) {
        setBusy(false);
        return setMsg(uploadedImg.error);
      }
      epImageUrl = uploadedImg.url;
    }

    const path = `${drama.slug}/s${season}e${episode}.${lang}.srt`;
    const storageRes = await supabase.storage.from('subs').upload(path, file, { upsert: true });
    let errMsg = storageRes.error?.message ?? null;
    if (!errMsg) {
      const subPayload: { drama_id: number; season: number; episode: number; lang: string; file_path: string; image_url?: string } = {
        drama_id: drama.id,
        season,
        episode,
        lang,
        file_path: path,
      };
      if (epImageUrl) subPayload.image_url = epImageUrl;

      const dbRes = await supabase.from('subtitles').upsert(
        subPayload,
        { onConflict: 'drama_id,season,episode,lang' }
      );
      errMsg = dbRes.error?.message ?? null;
    }
    setBusy(false);
    if (errMsg) return setMsg(errMsg);
    setEpImage(null);
    setMsg('Upload ho gaya');
    form.reset();
    load();
  }

  function startEditSub(sub: Sub) {
    setEditingSubId(sub.id);
    setEditSeason(String(sub.season));
    setEditEpisode(String(sub.episode));
    setEditLang(sub.lang);
    setEditSubFile(null);
    setEditEpImage(null);
  }

  async function saveSubEdit(sub: Sub) {
    const season = Number(editSeason);
    const episode = Number(editEpisode);
    const lang = editLang;
    if (season < 1 || episode < 1) return setMsg('Season aur Episode 1 ya us se bara rakhen');

    setBusy(true);
    let newPath = sub.file_path;

    if (editSubFile) {
      if (!editSubFile.name.toLowerCase().endsWith('.srt')) {
        setBusy(false);
        return setMsg('Sirf .srt file');
      }
      if (editSubFile.size > 1024 * 1024) {
        setBusy(false);
        return setMsg('File 1 MB se bari hai');
      }
      try {
        new TextDecoder('utf-8', { fatal: true }).decode(await editSubFile.arrayBuffer());
      } catch {
        setBusy(false);
        return setMsg('File ko UTF-8 main save karke dobara upload karen');
      }
      const folder = sub.file_path.split('/')[0] || 'subs';
      newPath = `${folder}/s${season}e${episode}.${lang}.srt`;
      const up = await supabase.storage.from('subs').upload(newPath, editSubFile, { upsert: true });
      if (up.error) {
        setBusy(false);
        return setMsg(up.error.message);
      }
    }

    const updates: { season: number; episode: number; lang: string; file_path: string; image_url?: string } = {
      season,
      episode,
      lang,
      file_path: newPath,
    };

    if (editEpImage) {
      const folder = sub.file_path.split('/')[0] || 'episodes';
      const uploadedImg = await uploadImage(editEpImage, 'episodes', `${folder}-s${season}e${episode}`);
      if (uploadedImg.error) {
        setBusy(false);
        return setMsg(uploadedImg.error);
      }
      if (uploadedImg.url) updates.image_url = uploadedImg.url;
    }

    const { error } = await supabase
      .from('subtitles')
      .update(updates)
      .eq('id', sub.id);
    setBusy(false);
    if (error) return setMsg(error.message);
    setEditingSubId(null);
    setEditSubFile(null);
    setEditEpImage(null);
    setMsg('Subtitle update ho gaya');
    load();
  }

  async function remove(sub: Sub) {
    if (!window.confirm('Delete karna hai?')) return;
    const file = await supabase.storage.from('subs').remove([sub.file_path]);
    if (file.error) return setMsg(file.error.message);
    const { error } = await supabase.from('subtitles').delete().eq('id', sub.id);
    setMsg(error ? error.message : 'Delete ho gaya');
    load();
  }

  return (
    <div className="mt-6 space-y-6">
      {/* Status Banner */}
      {msg && (
        <div
          role="status"
          className="animate-scale-in flex items-center justify-between gap-3 rounded-2xl border border-amber-400/30 bg-amber-500/12 px-4 py-3 text-sm font-medium text-amber-100"
        >
          <div className="flex items-center gap-3">
            <Bell className="h-4 w-4 shrink-0 text-amber-300" />
            <p>{msg}</p>
          </div>
          <button
            type="button"
            onClick={() => setMsg('')}
            aria-label="Close message"
            className="text-amber-300/70 transition-colors hover:text-amber-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Quick Stats */}
      <div className="animate-fade-up grid gap-4 sm:grid-cols-3" style={{ animationDelay: '60ms' }}>
        <div className="card-cinematic flex items-center gap-4 rounded-2xl p-5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-400/25 bg-amber-500/12 text-amber-300">
            <Film className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-medium tracking-wider text-zinc-400 uppercase">Dramas</p>
            <p className="mt-0.5 text-2xl font-bold text-white">{dramas.length}</p>
          </div>
        </div>

        <div className="card-cinematic flex items-center gap-4 rounded-2xl p-5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-500/12 text-emerald-300">
            <Subtitles className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-medium tracking-wider text-zinc-400 uppercase">Subtitles</p>
            <p className="mt-0.5 text-2xl font-bold text-white">{subs.length}</p>
          </div>
        </div>

        <div className="card-cinematic flex items-center gap-4 rounded-2xl p-5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/12 text-sky-300">
            <Languages className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-medium tracking-wider text-zinc-400 uppercase">Languages</p>
            <p className="mt-0.5 text-2xl font-bold text-white">UR / EN</p>
          </div>
        </div>
      </div>

      {/* Forms Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Add Drama + Upload Subtitle */}
        <div className="space-y-6 lg:col-span-5">
          {/* Add Drama Card */}
          <section
            className="card-cinematic animate-fade-up rounded-2xl p-5 sm:p-6"
            style={{ animationDelay: '100ms' }}
          >
            <div className="mb-4 flex items-center gap-2.5">
              <PlusCircle className="h-5 w-5 text-amber-400" />
              <h2 className="font-display text-base font-bold tracking-wide text-white">
                Add Drama
              </h2>
            </div>

            <form onSubmit={addDrama} className="grid gap-3.5">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                  Drama Title
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Drama title"
                  required
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                  <ImagePlus className="h-3.5 w-3.5 text-amber-400" />
                  <span>Drama Background Image (optional, max 2 MB)</span>
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setDramaImage(e.target.files?.[0] ?? null)}
                  className="w-full cursor-pointer rounded-xl border border-dashed border-amber-400/30 bg-[#0b0b11] px-3.5 py-2.5 text-xs text-zinc-300 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-amber-500/20 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-amber-300 hover:border-amber-400/55"
                />
              </div>

              <button
                disabled={busy}
                className="btn-gold inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm"
              >
                {busy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    <span>Add Drama</span>
                  </>
                )}
              </button>
            </form>
          </section>

          {/* Upload Subtitle Card */}
          <section
            className="card-cinematic animate-fade-up rounded-2xl p-5 sm:p-6"
            style={{ animationDelay: '140ms' }}
          >
            <div className="mb-4 flex items-center gap-2.5">
              <UploadCloud className="h-5 w-5 text-amber-400" />
              <h2 className="font-display text-base font-bold tracking-wide text-white">
                Upload Subtitle
              </h2>
            </div>

            <form onSubmit={upload} className="grid gap-3.5">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                  Drama Series
                </label>
                <select name="drama" required defaultValue="" className={`${fieldClass} invalid:text-zinc-500`}>
                  <option value="" disabled hidden>Drama chunen</option>
                  {dramas.map((d) => (
                    <option key={d.id} value={d.id} className='text-white'>
                      {d.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                    Season
                  </label>
                  <input
                    name="season"
                    type="number"
                    min="1"
                    placeholder='Season'
                    required
                    className={fieldClass}
                    aria-label="Season"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                    Episode
                  </label>
                  <input
                    name="episode"
                    type="number"
                    min="1"
                    placeholder="Episode"
                    required
                    className={fieldClass}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                  Language
                </label>
                <select name="lang" className={fieldClass}>
                  <option value="ur">Urdu</option>
                  <option value="en">English</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                  Subtitle File (.srt, max 1 MB, UTF-8)
                </label>
                <input
                  name="file"
                  type="file"
                  accept=".srt"
                  required
                  className="w-full cursor-pointer rounded-xl border border-dashed border-amber-400/30 bg-[#0b0b11] px-3.5 py-2.5 text-xs text-zinc-300 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-amber-500/20 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-amber-300 hover:border-amber-400/55"
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                  <ImagePlus className="h-3.5 w-3.5 text-amber-400" />
                  <span>Episode Image (optional, max 2 MB)</span>
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setEpImage(e.target.files?.[0] ?? null)}
                  className="w-full cursor-pointer rounded-xl border border-dashed border-amber-400/30 bg-[#0b0b11] px-3.5 py-2.5 text-xs text-zinc-300 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-amber-500/20 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-amber-300 hover:border-amber-400/55"
                />
              </div>

              <button
                disabled={busy}
                className="btn-gold mt-1 inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm"
              >
                {busy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <UploadCloud className="h-4 w-4" />
                    <span>Upload</span>
                  </>
                )}
              </button>
            </form>
          </section>
        </div>

        {/* Right Column: Dramas List + Uploaded Subtitles List */}
        <div className="space-y-6 lg:col-span-7">
          {/* Dramas List */}
          <section
            className="card-cinematic animate-fade-up rounded-2xl p-5 sm:p-6"
            style={{ animationDelay: '160ms' }}
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Film className="h-5 w-5 text-amber-400" />
                <h2 className="font-display text-base font-bold tracking-wide text-white">
                  Added Dramas
                </h2>
              </div>
              <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs font-medium text-zinc-300">
                {dramas.length} total
              </span>
            </div>

            {dramas.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 py-10 text-center text-zinc-500">
                <Film className="mb-2 h-7 w-7 text-zinc-600" />
                <p className="text-sm font-medium text-zinc-400">Abhi koi drama add nahi hua</p>
              </div>
            ) : (
              <ul className="max-h-[320px] space-y-2.5 overflow-y-auto pr-1">
                {dramas.map((d) => {
                  const isEditing = editingDramaId === d.id;
                  return (
                    <li
                      key={d.id}
                      className="rounded-xl border border-white/8 bg-[#0b0b11]/80 p-3.5 transition-colors hover:border-amber-400/30"
                    >
                      {isEditing ? (
                        <div className="grid gap-3">
                          <input
                            value={editDramaTitle}
                            onChange={(e) => setEditDramaTitle(e.target.value)}
                            placeholder="Drama title"
                            className={fieldClass}
                          />
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setEditDramaImage(e.target.files?.[0] ?? null)}
                            className="w-full cursor-pointer rounded-xl border border-dashed border-amber-400/30 bg-[#0b0b11] px-3 py-2 text-xs text-zinc-300 file:mr-2.5 file:cursor-pointer file:rounded-lg file:border-0 file:bg-amber-500/20 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-amber-300"
                          />
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => saveDramaEdit(d)}
                              className="btn-gold inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>Save</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingDramaId(null)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-zinc-300 hover:bg-white/10"
                            >
                              <X className="h-3.5 w-3.5" />
                              <span>Cancel</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="relative h-11 w-16 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-black/50">
                              <img
                                src={d.image_url || '/mehmet-bg.webp'}
                                alt={d.title}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-zinc-100">
                                {d.title}
                              </p>
                              <p className="truncate text-[11px] text-zinc-500">
                                /{d.slug}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <button
                              type="button"
                              onClick={() => startEditDrama(d)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/4 px-3 py-1.5 text-xs font-semibold text-zinc-300 transition-all hover:border-amber-400/40 hover:bg-amber-500/15 hover:text-amber-200"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => removeDrama(d)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/4 px-3 py-1.5 text-xs font-semibold text-zinc-300 transition-all hover:border-rose-500/40 hover:bg-rose-500/15 hover:text-rose-200"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Uploaded Subtitles List */}
          <section
            className="card-cinematic animate-fade-up rounded-2xl p-5 sm:p-6"
            style={{ animationDelay: '200ms' }}
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <FileText className="h-5 w-5 text-amber-400" />
                <h2 className="font-display text-base font-bold tracking-wide text-white">
                  Uploaded Subtitles
                </h2>
              </div>
              <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs font-medium text-zinc-300">
                {subs.length} total
              </span>
            </div>

            {subs.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 py-14 text-center text-zinc-500">
                <Subtitles className="mb-2 h-8 w-8 text-zinc-600" />
                <p className="text-sm font-medium text-zinc-400">No subtitles uploaded yet</p>
                <p className="mt-1 text-xs">Use the upload form to add your first .srt file.</p>
              </div>
            ) : (
              <ul className="max-h-[460px] space-y-2.5 overflow-y-auto pr-1">
                {subs.map((s) => {
                  const isEditing = editingSubId === s.id;
                  return (
                    <li
                      key={s.id}
                      className="rounded-xl border border-white/8 bg-[#0b0b11]/80 p-3.5 transition-colors hover:border-amber-400/30"
                    >
                      {isEditing ? (
                        <div className="grid gap-3">
                          <p className="text-xs font-semibold text-amber-300">
                            Editing: {s.dramas?.title}
                          </p>
                          <div className="grid grid-cols-3 gap-2.5">
                            <input
                              type="number"
                              min="1"
                              value={editSeason}
                              onChange={(e) => setEditSeason(e.target.value)}
                              aria-label="Season"
                              placeholder="Season"
                              className={fieldClass}
                            />
                            <input
                              type="number"
                              min="1"
                              value={editEpisode}
                              onChange={(e) => setEditEpisode(e.target.value)}
                              aria-label="Episode"
                              placeholder="Episode"
                              className={fieldClass}
                            />
                            <select
                              value={editLang}
                              onChange={(e) => setEditLang(e.target.value)}
                              aria-label="Language"
                              className={fieldClass}
                            >
                              <option value="ur">Urdu</option>
                              <option value="en">English</option>
                            </select>
                          </div>
                          <input
                            type="file"
                            accept=".srt"
                            onChange={(e) => setEditSubFile(e.target.files?.[0] ?? null)}
                            className="w-full cursor-pointer rounded-xl border border-dashed border-amber-400/30 bg-[#0b0b11] px-3 py-2 text-xs text-zinc-300 file:mr-2.5 file:cursor-pointer file:rounded-lg file:border-0 file:bg-amber-500/20 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-amber-300"
                          />
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setEditEpImage(e.target.files?.[0] ?? null)}
                            className="w-full cursor-pointer rounded-xl border border-dashed border-sky-400/30 bg-[#0b0b11] px-3 py-2 text-xs text-zinc-300 file:mr-2.5 file:cursor-pointer file:rounded-lg file:border-0 file:bg-sky-500/20 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-sky-300"
                          />
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => saveSubEdit(s)}
                              className="btn-gold inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>Save</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingSubId(null)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-zinc-300 hover:bg-white/10"
                            >
                              <X className="h-3.5 w-3.5" />
                              <span>Cancel</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                          <div className="flex min-w-0 flex-1 items-center gap-3">
                            {s.image_url && (
                              <div className="relative h-11 w-16 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-black/50">
                                <img
                                  src={s.image_url}
                                  alt={`S${s.season}E${s.episode}`}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-zinc-100">
                                {s.dramas?.title}
                              </p>
                              <div className="mt-1 flex flex-wrap items-center gap-2">
                                <span className="rounded-md border border-amber-400/20 bg-amber-500/10 px-2 py-0.5 text-[11px] font-bold tracking-wider text-amber-300">
                                  S{s.season}E{s.episode}
                                </span>
                                <span
                                  className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold uppercase ${s.lang === 'ur'
                                      ? 'border-amber-400/25 bg-amber-500/10 text-amber-300'
                                      : 'border-sky-400/25 bg-sky-500/10 text-sky-300'
                                    }`}
                                >
                                  {s.lang}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <button
                              type="button"
                              onClick={() => startEditSub(s)}
                              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/4 px-3 py-1.5 text-xs font-semibold text-zinc-300 transition-all hover:border-amber-400/40 hover:bg-amber-500/15 hover:text-amber-200"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => remove(s)}
                              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/4 px-3 py-1.5 text-xs font-semibold text-zinc-300 transition-all hover:border-rose-500/40 hover:bg-rose-500/15 hover:text-rose-200"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
