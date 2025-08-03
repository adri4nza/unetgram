import { useState, useEffect, useCallback } from "react";
import { firestore, storage } from "../firebase/firebase";
import { ref, uploadString, getDownloadURL, deleteObject } from "firebase/storage";
import { 
  addDoc, 
  collection, 
  serverTimestamp, 
  deleteDoc, 
  doc as firestoreDoc, 
  setDoc, 
  getDocs, 
  getDoc, 
  query, 
  orderBy, 
  collection as firestoreCollection 
} from "firebase/firestore";

const STORY_DURATION = 3000;

export default function useStories(authUser, showToast) {
  const [isUploading, setIsUploading] = useState(false);
  const [stories, setStories] = useState([]);
  const [loadingStories, setLoadingStories] = useState(true);
  const [viewers, setViewers] = useState([]);
  const [loadingViewers, setLoadingViewers] = useState(false);

  // Fetch stories
  const fetchStories = useCallback(async () => {
    if (!authUser) return;
    setLoadingStories(true);
    const userDoc = await getDoc(firestoreDoc(firestore, "users", authUser.uid));
    const userData = userDoc.data();
    const following = userData?.following || [];
    const usersToFetch = [authUser.uid, ...following];
    const storiesArr = [];
    const now = Date.now();
    for (const uid of usersToFetch) {
      const userDocSnap = await getDoc(firestoreDoc(firestore, "users", uid));
      const userData = userDocSnap.data();
      const username = userData?.username || userData?.displayName || "";
      const profilePic = userData?.profilePicURL || "";
      const q = query(collection(firestore, "stories", uid, "items"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      const validStories = snap.docs.filter(doc => {
        const createdAt = doc.data().createdAt;
        if (!createdAt) return false;
        const createdAtMs = createdAt.seconds ? createdAt.seconds * 1000 : createdAt.toMillis ? createdAt.toMillis() : null;
        if (!createdAtMs) return false;
        return now - createdAtMs < 24 * 60 * 60 * 1000;
      });
      if (validStories.length > 0) {
        storiesArr.push({
          userId: uid,
          username,
          profilePic,
          isOwn: uid === authUser.uid,
          stories: validStories.map(doc => ({
            id: doc.id,
            img: doc.data().imageURL,
            text: doc.data().text || "",
            createdAt: doc.data().createdAt,
          })),
        });
      }
    }
    setStories(storiesArr);
    setLoadingStories(false);
  }, [authUser]);

  // Upload story
  const uploadStory = useCallback(async (fileDataUrl, storyText = "") => {
    if (!fileDataUrl || !authUser) return;
    setIsUploading(true);
    try {
      const storyRef = ref(storage, `stories/${authUser.uid}/${Date.now()}`);
      await uploadString(storyRef, fileDataUrl, "data_url");
      const downloadURL = await getDownloadURL(storyRef);
      await addDoc(collection(firestore, "stories", authUser.uid, "items"), {
        userId: authUser.uid,
        username: authUser.username || authUser.displayName || "",
        imageURL: downloadURL,
        text: storyText,
        createdAt: serverTimestamp(),
      });
      showToast && showToast("Éxito", "Historia subida correctamente", "success");
      fetchStories();
    } catch (error) {
      showToast && showToast("Error", error.message, "error");
    } finally {
      setIsUploading(false);
    }
  }, [authUser, showToast, fetchStories]);

  // Delete story
  const deleteStory = useCallback(async (selectedUser, selectedStory, onSuccess) => {
    if (!selectedUser || !selectedStory) return;
    try {
      const url = selectedStory.img;
      const match = url.match(/%2F([^%?]+)\?/);
      const fileName = match ? decodeURIComponent(match[1]) : null;
      if (fileName) {
        const fileRef = ref(storage, `stories/${selectedUser.userId}/${fileName}`);
        await deleteObject(fileRef);
      }
      await deleteDoc(firestoreDoc(firestore, "stories", selectedUser.userId, "items", selectedStory.id));
      showToast && showToast("Historia eliminada", "La historia fue borrada correctamente", "success");
      onSuccess && onSuccess();
      fetchStories();
    } catch (error) {
      showToast && showToast("Error", error.message, "error");
    }
  }, [showToast, fetchStories]);

  // Mark story as viewed
  const markStoryAsViewed = useCallback(async (selectedUser, selectedStory) => {
    if (!selectedUser || !selectedStory || !authUser) return;
    if (selectedUser.userId === authUser.uid) return;
    if (!selectedUser.userId || !selectedStory.id || !authUser.uid) return;
    try {
      await setDoc(
        firestoreDoc(firestore, "stories", selectedUser.userId, "items", selectedStory.id, "views", authUser.uid),
        {
          userId: authUser.uid,
          username: authUser.username || authUser.displayName || "",
          profilePicURL: authUser.profilePicURL || "",
          viewedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (e) {
      // Silencioso
    }
  }, [authUser]);

  // Fetch viewers
  const fetchViewers = useCallback(async (selectedUser, selectedStory) => {
    setViewers([]);
    if (!selectedUser || !selectedStory || !authUser) return;
    if (selectedUser.userId !== authUser.uid) return;
    setLoadingViewers(true);
    try {
      const viewsSnap = await getDocs(
        firestoreCollection(
          firestore,
          "stories",
          selectedUser.userId,
          "items",
          selectedStory.id,
          "views"
        )
      );
      const viewersArr = [];
      for (const docSnap of viewsSnap.docs) {
        const data = docSnap.data();
        viewersArr.push({
          userId: data.userId,
          username: data.username,
          profilePicURL: data.profilePicURL,
          viewedAt: data.viewedAt,
        });
      }
      setViewers(viewersArr);
    } catch (e) {
      setViewers([]);
    }
    setLoadingViewers(false);
  }, [authUser]);

  // Efectos para cargar historias al montar/cambiar usuario
  useEffect(() => {
    fetchStories();
  }, [authUser, fetchStories]);

  return {
    isUploading,
    stories,
    loadingStories,
    viewers,
    loadingViewers,
    fetchStories,
    uploadStory,
    deleteStory,
    markStoryAsViewed,
    fetchViewers,
  };
}
