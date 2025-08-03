import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { firestore } from "../firebase/firebase";

/**
 * Hook para obtener múltiples perfiles de usuario por sus UIDs.
 * @param {string[]} uids
 * @returns {{ profiles: Record<string, any>, loading: boolean }}
 */
const useGetUserProfilesByIds = (uids) => {
  const [profiles, setProfiles] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!uids || uids.length === 0) {
      setProfiles({});
      return;
    }
    setLoading(true);
    const fetchProfiles = async () => {
      try {
        // Firestore limita a 10 elementos en 'in'
        const chunks = [];
        for (let i = 0; i < uids.length; i += 10) {
          chunks.push(uids.slice(i, i + 10));
        }
        let allProfiles = {};
        for (const chunk of chunks) {
          const q = query(collection(firestore, "users"), where("uid", "in", chunk));
          const snap = await getDocs(q);
          snap.forEach(doc => {
            allProfiles[doc.data().uid] = doc.data();
          });
        }
        setProfiles(allProfiles);
      } catch {
        setProfiles({});
      } finally {
        setLoading(false);
      }
    };
    fetchProfiles();
  }, [uids]);

  return { profiles, loading };
};

export default useGetUserProfilesByIds;
