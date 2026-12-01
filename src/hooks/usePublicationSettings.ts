import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { PublicationSettings, VisibleColumns } from '@/types';

const DEFAULT_COLUMNS: VisibleColumns = {
  date: true,
  time: true,
  type: true,
  room: true,
  studentName: true,
  nim: true,
  advisor: true,
  examiner: true,
  thesisTitle: true,
  invitation: true,
};

const DEFAULT_SETTINGS: PublicationSettings = {
  isPublished: true,
  visibleColumns: DEFAULT_COLUMNS,
};

export function usePublicationSettings() {
  const [settings, setSettings] = useState<PublicationSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from('publication_settings')
      .select('*')
      .eq('id', 1)
      .single();

    if (err) {
      // If row doesn't exist yet, use defaults
      if (err.code === 'PGRST116') {
        setSettings(DEFAULT_SETTINGS);
      } else {
        setError(err.message);
      }
    } else if (data) {
      setSettings({
        isPublished: data.is_published,
        visibleColumns: data.visible_columns as VisibleColumns,
      });
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const updateSettings = useCallback(
    async (updated: PublicationSettings) => {
      setSaving(true);
      setError(null);

      const payload = {
        id: 1,
        is_published: updated.isPublished,
        visible_columns: updated.visibleColumns,
      };

      const { error: err } = await supabase
        .from('publication_settings')
        .upsert(payload, { onConflict: 'id' });

      if (err) {
        setError(err.message);
      } else {
        setSettings(updated);
      }
      setSaving(false);
      return !err;
    },
    []
  );

  const togglePublished = useCallback(async () => {
    const updated = { ...settings, isPublished: !settings.isPublished };
    return updateSettings(updated);
  }, [settings, updateSettings]);

  const toggleColumn = useCallback(
    async (key: keyof VisibleColumns) => {
      const updated = {
        ...settings,
        visibleColumns: {
          ...settings.visibleColumns,
          [key]: !settings.visibleColumns[key],
        },
      };
      return updateSettings(updated);
    },
    [settings, updateSettings]
  );

  return {
    settings,
    loading,
    saving,
    error,
    togglePublished,
    toggleColumn,
    updateSettings,
    refetch: fetchSettings,
  };
}
