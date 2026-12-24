import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";

const ENDPOINTS = {
  courses: "/courses",
  assignments: "/assignments",
  certificates: "/certificates",
  study_sessions: "/study-sessions",
};

function sortRows(rows, orderBy, ascending) {
  const field = orderBy === "created_at" ? "createdAt" : orderBy;
  return [...rows].sort((a, b) => {
    const aValue = a[field] ?? "";
    const bValue = b[field] ?? "";
    if (aValue === bValue) return 0;
    const result = aValue > bValue ? 1 : -1;
    return ascending ? result : -result;
  });
}

/**
 * Fetches rows from an owner-scoped API resource and exposes helpers to
 * insert, update and delete rows without page-level boilerplate.
 */
export function useUserTable(table, orderBy = "created_at", ascending = false) {
  const { user } = useAuth();
  const endpoint = ENDPOINTS[table];
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRows = useCallback(async () => {
    if (!user?.id || !endpoint) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        sort: orderBy,
        order: ascending ? "asc" : "desc",
      });
      const data = await api(`${endpoint}?${params.toString()}`);
      setRows(Array.isArray(data) ? data : []);
    } catch (fetchError) {
      setError(fetchError.message);
    } finally {
      setLoading(false);
    }
  }, [user?.id, endpoint, orderBy, ascending]);

  useEffect(() => {
    fetchRows();
  }, [fetchRows]);

  const insert = async (values) => {
    if (!endpoint) return null;
    try {
      const created = await api(endpoint, { method: "POST", body: values });
      setRows((prev) => sortRows([created, ...prev], orderBy, ascending));
      return created;
    } catch (insertError) {
      setError(insertError.message);
      return null;
    }
  };

  const update = async (id, values) => {
    if (!endpoint) return null;
    try {
      const updated = await api(`${endpoint}/${id}`, { method: "PUT", body: values });
      setRows((prev) =>
        sortRows(
          prev.map((row) => (row.id === id ? updated : row)),
          orderBy,
          ascending
        )
      );
      return updated;
    } catch (updateError) {
      setError(updateError.message);
      return null;
    }
  };

  const remove = async (id) => {
    if (!endpoint) return false;
    try {
      await api(`${endpoint}/${id}`, { method: "DELETE" });
      setRows((prev) => prev.filter((row) => row.id !== id));
      return true;
    } catch (deleteError) {
      setError(deleteError.message);
      return false;
    }
  };

  return { rows, loading, error, refetch: fetchRows, insert, update, remove };
}
