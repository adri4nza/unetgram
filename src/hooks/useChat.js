import { useState, useEffect, useRef, useCallback } from "react";
import { firestore, storage } from "../firebase/firebase";
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  where,
  getDocs,
  doc,
  getDoc,
  deleteDoc,
} from "firebase/firestore";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";

export default function useChat(authUser) {
  const [selectedChat, setSelectedChat] = useState(null);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [followedUsers, setFollowedUsers] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const messagesEndRef = useRef();
  const fileInputRef = useRef();

  // Obtener usuarios seguidos
  useEffect(() => {
    const fetchFollowedUsers = async () => {
      if (!authUser) return;
      const userDoc = await getDoc(doc(firestore, "users", authUser.uid));
      const userData = userDoc.data();
      const following = userData?.following || [];
      if (following.length === 0) return setFollowedUsers([]);
      const usersRef = collection(firestore, "users");
      const q = query(usersRef, where("uid", "in", following));
      const snapshot = await getDocs(q);
      const users = snapshot.docs.map(doc => doc.data());
      setFollowedUsers(users);
      if (users.length > 0 && !selectedChat) setSelectedChat(users[0]);
    };
    fetchFollowedUsers();
    // eslint-disable-next-line
  }, [authUser]);

  // Escuchar mensajes en tiempo real
  useEffect(() => {
    if (!authUser || !selectedChat) return;
    setLoadingMessages(true);
    const chatId = getChatId(authUser.uid, selectedChat.uid);
    const q = query(
      collection(firestore, "messages"),
      where("chatId", "==", chatId),
      orderBy("createdAt", "asc")
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoadingMessages(false);
    });
    return () => {
      setMessages([]);
      setLoadingMessages(false);
      unsubscribe();
    };
    // eslint-disable-next-line
  }, [authUser, selectedChat]);

  // Scroll automático al último mensaje
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  function getChatId(uid1, uid2) {
    return [uid1, uid2].sort().join("_");
  }

  const handleSendImage = useCallback(async () => {
    if (!imageFile || !authUser || !selectedChat) return;
    const chatId = getChatId(authUser.uid, selectedChat.uid);
    const storageRef = ref(storage, `chatImages/${chatId}/${Date.now()}_${imageFile.name}`);
    const uploadTask = uploadBytesResumable(storageRef, imageFile);
    return new Promise((resolve, reject) => {
      uploadTask.on(
        "state_changed",
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadProgress(progress);
        },
        (error) => {
          setUploadProgress(0);
          reject(error);
        },
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          await addDoc(collection(firestore, "messages"), {
            chatId,
            senderId: authUser.uid,
            receiverId: selectedChat.uid,
            imageUrl: downloadURL,
            createdAt: serverTimestamp(),
          });
          setImageFile(null);
          setImagePreview(null);
          setUploadProgress(0);
          resolve();
        }
      );
    });
  }, [imageFile, authUser, selectedChat]);

  const handleSendMessage = useCallback(async () => {
    if (imageFile) {
      await handleSendImage();
      return;
    }
    if (!message.trim() || !authUser || !selectedChat) return;
    if (message.length > 200) {
      alert("El mensaje no puede tener más de 200 caracteres.");
      return;
    }
    const chatId = getChatId(authUser.uid, selectedChat.uid);
    await addDoc(collection(firestore, "messages"), {
      chatId,
      senderId: authUser.uid,
      receiverId: selectedChat.uid,
      text: message,
      createdAt: serverTimestamp(),
    });
    setMessage("");
  }, [imageFile, message, authUser, selectedChat, handleSendImage]);

  const handleDeleteChat = useCallback(async () => {
    if (!authUser || !selectedChat) return;
    if (!window.confirm("¿Seguro que quieres eliminar todos los mensajes de este chat?")) return;
    const chatId = getChatId(authUser.uid, selectedChat.uid);
    const q = query(collection(firestore, "messages"), where("chatId", "==", chatId));
    const snapshot = await getDocs(q);
    const batchDeletes = snapshot.docs.map(docSnap => deleteDoc(docSnap.ref));
    await Promise.all(batchDeletes);
    setMessages([]);
  }, [authUser, selectedChat]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith("image/")) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    } else {
      setImageFile(null);
      setImagePreview(null);
    }
  };

  return {
    selectedChat,
    setSelectedChat,
    message,
    setMessage,
    messages,
    setMessages,
    followedUsers,
    loadingMessages,
    showChat,
    setShowChat,
    imageFile,
    setImageFile,
    imagePreview,
    setImagePreview,
    uploadProgress,
    setUploadProgress,
    messagesEndRef,
    fileInputRef,
    handleSendMessage,
    handleDeleteChat,
    handleImageChange,
  };
}
