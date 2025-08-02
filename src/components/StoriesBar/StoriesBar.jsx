import { Box, Avatar, Text, Flex, Modal, ModalOverlay, ModalContent, ModalBody, ModalCloseButton, useDisclosure, Image, IconButton, Progress } from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { ChevronLeftIcon, ChevronRightIcon, AddIcon, DeleteIcon } from "@chakra-ui/icons";
import { firestore, storage } from "../../firebase/firebase";
import { ref, uploadString, getDownloadURL, deleteObject } from "firebase/storage";
import useAuthStore from "../../store/authStore";
import useShowToast from "../../hooks/useShowToast";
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

const STORY_DURATION = 3000; // 3 segundos

const StoriesBar = () => {
  const [selectedUserIdx, setSelectedUserIdx] = useState(null);
  const [selectedStoryIdx, setSelectedStoryIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const authUser = useAuthStore((state) => state.user);
  const showToast = useShowToast();
  const [isUploading, setIsUploading] = useState(false);
  const [stories, setStories] = useState([]);
  const [loadingStories, setLoadingStories] = useState(true);
  const [viewers, setViewers] = useState([]); // Para guardar los viewers de la historia seleccionada
  const [loadingViewers, setLoadingViewers] = useState(false);

  // Mover estas líneas arriba para evitar ReferenceError
  const selectedUser = selectedUserIdx !== null ? stories[selectedUserIdx] : null;
  const selectedStory = selectedUser ? selectedUser.stories[selectedStoryIdx] : null;

  const handleStoryClick = (userIdx) => {
    setSelectedUserIdx(userIdx);
    setSelectedStoryIdx(0);
    onOpen();
  };

  const handleClose = () => {
    setSelectedUserIdx(null);
    setSelectedStoryIdx(0);
    onClose();
  };

  const handlePrev = () => {
    if (selectedUserIdx === null) return;
    if (selectedStoryIdx > 0) {
      setSelectedStoryIdx(selectedStoryIdx - 1);
    } else if (selectedUserIdx > 0) {
      const prevUserIdx = selectedUserIdx - 1;
      setSelectedUserIdx(prevUserIdx);
      setSelectedStoryIdx(stories[prevUserIdx].stories.length - 1);
    }
  };

  const handleNext = () => {
    if (selectedUserIdx === null) return;
    const userStories = stories[selectedUserIdx].stories;
    if (selectedStoryIdx < userStories.length - 1) {
      setSelectedStoryIdx(selectedStoryIdx + 1);
    } else if (selectedUserIdx < stories.length - 1) {
      setSelectedUserIdx(selectedUserIdx + 1);
      setSelectedStoryIdx(0);
    } else {
      handleClose();
    }
  };

  // Autoavance y barra de progreso animada
  useEffect(() => {
    if (!isOpen || selectedUserIdx === null || selectedStoryIdx === null) return;
    setProgress(0);
    let start;
    let frame;
    function animate(ts) {
      if (!start) start = ts;
      const elapsed = ts - start;
      const percent = Math.min((elapsed / STORY_DURATION) * 100, 100);
      setProgress(percent);
      if (percent < 100) {
        frame = requestAnimationFrame(animate);
      } else {
        handleNext();
      }
    }
    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [isOpen, selectedUserIdx, selectedStoryIdx]);

  // Manejo de selección de archivo
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setSelectedFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreviewUrl(reader.result);
      reader.readAsDataURL(file);
    } else {
      setPreviewUrl(null);
    }
  };

  const handleUploadModalClose = () => {
    setIsUploadOpen(false);
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  const handleUploadStory = async () => {
    if (!selectedFile || !authUser) return;
    setIsUploading(true);
    try {
      // Subir imagen a Storage
      const storyRef = ref(storage, `stories/${authUser.uid}/${Date.now()}`);
      await uploadString(storyRef, previewUrl, "data_url");
      const downloadURL = await getDownloadURL(storyRef);
      // Guardar metadata en Firestore (colección stories, subcolección items)
      await addDoc(collection(firestore, "stories", authUser.uid, "items"), {
        userId: authUser.uid,
        username: authUser.username || authUser.displayName || "",
        imageURL: downloadURL,
        createdAt: serverTimestamp(),
      });
      showToast("Éxito", "Historia subida correctamente", "success");
      handleUploadModalClose();
    } catch (error) {
      showToast("Error", error.message, "error");
    } finally {
      setIsUploading(false);
    }
  };

  // Eliminar historia
  const handleDeleteStory = async () => {
    if (!selectedUser || !selectedStory) return;
    if (!window.confirm("¿Seguro que quieres borrar esta historia?")) return;
    try {
      // Extraer el nombre del archivo de la URL de Storage (último segmento después del último %2F)
      const url = selectedStory.img;
      // Buscar el último %2F y tomar lo que sigue hasta el ?
      const match = url.match(/%2F([^%?]+)\?/);
      const fileName = match ? decodeURIComponent(match[1]) : null;
      if (fileName) {
        const fileRef = ref(storage, `stories/${selectedUser.userId}/${fileName}`);
        await deleteObject(fileRef);
      }
      await deleteDoc(firestoreDoc(firestore, "stories", selectedUser.userId, "items", selectedStory.id));
      showToast("Historia eliminada", "La historia fue borrada correctamente", "success");
      handleClose();
      // Recargar historias después de borrar
      fetchStories();
    } catch (error) {
      showToast("Error", error.message, "error");
    }
  };

  // Función compartida para recargar historias
  const fetchStories = async () => {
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
      // Filtrar historias de menos de 24 horas
      const validStories = snap.docs.filter(doc => {
        const createdAt = doc.data().createdAt;
        if (!createdAt) return false;
        // createdAt puede ser Timestamp o Date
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
            createdAt: doc.data().createdAt,
          })),
        });
      }
    }
    setStories(storiesArr);
    setLoadingStories(false);
  };

  // Recargar historias solo cuando el usuario cambia
  useEffect(() => {
    fetchStories();
  }, [authUser]);

  // Recargar historias después de subir una historia
  useEffect(() => {
    if (!isUploading && !isUploadOpen) {
      fetchStories();
    }
  }, [isUploading, isUploadOpen, authUser]);

  // Registrar visualización de historia
  useEffect(() => {
    const markStoryAsViewed = async () => {
      if (!isOpen || !selectedUser || !selectedStory || !authUser) return;
      // No registrar si es tu propia historia
      if (selectedUser.userId === authUser.uid) return;
      // Validar que todos los valores existen
      if (!selectedUser.userId || !selectedStory.id || !authUser.uid) {
        console.error("Algún valor es undefined:", {
          selectedUserId: selectedUser.userId,
          selectedStoryId: selectedStory.id,
          authUserId: authUser.uid
        });
        return;
      }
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
        // No mostrar error al usuario, es silencioso
        console.error("Error al marcar historia como vista:", e);
      }
    };
    markStoryAsViewed();
    // eslint-disable-next-line
  }, [isOpen, selectedUser, selectedStory, authUser]);

  // Obtener viewers de la historia seleccionada (solo si es tuya)
  useEffect(() => {
    const fetchViewers = async () => {
      setViewers([]);
      if (!isOpen || !selectedUser || !selectedStory || !authUser) return;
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
    };
    fetchViewers();
    // eslint-disable-next-line
  }, [isOpen, selectedUser, selectedStory, authUser]);

  return (
    <Box
      w="full"
      py={4}
      px={2}
      // bg="black"
      // borderBottomWidth={1}
      // borderColor="gray.700"
      zIndex={10}
      // boxShadow="md"
    >
      <Flex gap={4} overflowX="auto">
        {loadingStories ? (
          <Text color="white">Cargando historias...</Text>
        ) : (
          <>
            {/* Si el usuario logueado NO tiene historias, mostrar su avatar con + para subir */}
            {(!stories.some(u => u.isOwn)) && authUser && (
              <Box textAlign="center" position="relative">
                <Avatar
                  src={authUser.profilePicURL || undefined}
                  size="lg"
                  // border="1px solid #3182ce"
                  // boxShadow="0 0 0 1px #3182ce"
                  cursor="pointer"
                  onClick={() => setIsUploadOpen(true)}
                />
                <Box
                  position="absolute"
                  bottom={2}
                  right={2}
                  bg="blue.500"
                  borderRadius="full"
                  p={1}
                  boxSize={6}
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  pointerEvents="none"
                >
                  <AddIcon color="white" boxSize={3} />
                </Box>
                <Text mt={2} fontSize="sm" color="white" noOfLines={1} maxW={16}>
                  Tu
                </Text>
              </Box>
            )}
            {stories.map((user, idx) => (
              <Box key={user.userId} textAlign="center" position="relative">
                <Avatar
                  src={user.profilePic || undefined}
                  size="lg"
                  border={user.isOwn ? "2px solid #3182ce" : "2px solid #fff"}
                  cursor={user.isOwn ? "pointer" : "pointer"}
                  onClick={() => {
                    if (user.isOwn) {
                      if (user.stories.length > 0) handleStoryClick(idx);
                      else setIsUploadOpen(true);
                    } else handleStoryClick(idx);
                  }}
                />
                {/* Solo mostrar el + si el usuario NO tiene historias */}
                {user.isOwn && user.stories.length === 0 && (
                  <Box
                    position="absolute"
                    bottom={2}
                    right={2}
                    bg="blue.500"
                    borderRadius="full"
                    p={1}
                    boxSize={6}
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    pointerEvents="none"
                  >
                    <AddIcon color="white" boxSize={3} />
                  </Box>
                )}
                <Text mt={2} fontSize="sm" color="white" noOfLines={1} maxW={16}>
                  {user.isOwn ? "Tu" : user.username}
                </Text>
              </Box>
            ))}
          </>
        )}
      </Flex>
      {/* Modal de subida de historia */}
      <Modal isOpen={isUploadOpen} onClose={handleUploadModalClose} isCentered size="sm">
        <ModalOverlay />
        <ModalContent bg="card" borderRadius="lg">
          <ModalCloseButton color="text" />
          <ModalBody p={4} display="flex" flexDirection="column" alignItems="center">
            <Text color="text" fontWeight="bold" mb={4}>Subir nueva historia</Text>
            <input type="file" accept="image/*,video/*" style={{ display: "none" }} id="story-upload-input" onChange={handleFileChange} />
            {!previewUrl && (
              <label htmlFor="story-upload-input">
                <Box as="span" color="text" bg="primary" px={4} py={2} borderRadius="md" mb={4} _hover={{ bg: "hover" }} cursor="pointer">
                  Seleccionar archivo
                </Box>
              </label>
            )}
            {previewUrl && (
              <Image src={previewUrl} alt="preview" maxH="250px" borderRadius="md" mb={4} />
            )}
            {previewUrl && (
              <Box as="button" color="text" bg="primary" px={4} py={2} borderRadius="md" _hover={{ bg: "hover" }} onClick={handleUploadStory} isLoading={isUploading} disabled={isUploading}>
                {isUploading ? "Subiendo..." : "Subir historia"}
              </Box>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>
      <Modal isOpen={isOpen} onClose={handleClose} isCentered size="md">
        <ModalOverlay />
        <ModalContent bg="card" borderRadius="lg" minW="350px">
          <ModalBody p={4} display="flex" flexDirection="column" alignItems="center" position="relative">
            {selectedUser && selectedStory && (
              <>
                {/* Barra de progreso */}
                <Flex w="full" mb={2} gap={1}>
                  {selectedUser.stories.map((story, idx) => (
                    <Progress
                      key={story.id}
                      value={
                        idx < selectedStoryIdx
                          ? 100
                          : idx === selectedStoryIdx
                            ? progress
                            : 0
                      }
                      size="xs"
                      flex={1}
                      colorScheme="blue"
                      bg="gray.600"
                      borderRadius="md"
                      transition={idx === selectedStoryIdx ? "none" : "all 0.3s"}
                    />
                  ))}
                </Flex>
                {/* Header: avatar, username, botón subir y borrar */}
                <Flex w="full" alignItems="center" justifyContent="space-between" mb={2} px={1}>
                  <Flex alignItems="center" gap={2}>
                    <Avatar src={selectedUser.profilePic || undefined} size="md" />
                    <Text color="text" fontWeight="bold">{selectedUser.username}</Text>
                  </Flex>
                  {selectedUser.isOwn && (
                    <Flex gap={2}>
                      <IconButton
                        icon={<AddIcon />}
                        aria-label="Subir otra historia"
                        size="sm"
                        colorScheme="blue"
                        variant="ghost"
                        onClick={() => { setIsUploadOpen(true); handleClose(); }}
                        title="Subir otra historia"
                      />
                      <IconButton
                        icon={<DeleteIcon />}
                        aria-label="Borrar historia"
                        size="sm"
                        colorScheme="red"
                        variant="ghost"
                        onClick={handleDeleteStory}
                        title="Borrar historia"
                      />
                    </Flex>
                  )}
                </Flex>
                {/* Imagen y navegación */}
                <Box position="relative" w="full" display="flex" alignItems="center" justifyContent="center" minH="350px">
                  <IconButton
                    icon={<ChevronLeftIcon boxSize={6} />}
                    aria-label="Anterior"
                    onClick={handlePrev}
                    position="absolute"
                    left={0}
                    top="50%"
                    transform="translateY(-50%)"
                    bg="transparent"
                    color="text"
                    _hover={{ bg: "whiteAlpha.300" }}
                  />
                  <Image src={selectedStory.img} alt="story" borderRadius="md" maxH="400px" maxW="90%" objectFit="contain" mx="auto" />
                  <IconButton
                    icon={<ChevronRightIcon boxSize={6} />}
                    aria-label="Siguiente"
                    onClick={handleNext}
                    position="absolute"
                    right={0}
                    top="50%"
                    transform="translateY(-50%)"
                    bg="transparent"
                    color="text"
                    _hover={{ bg: "whiteAlpha.300" }}
                  />
                </Box>
                {/* Mostrar viewers si es tu historia */}
                {selectedUser.isOwn && (
                  <Box w="full" mt={4}>
                    <Text color="text" fontWeight="bold" mb={2} fontSize="sm">
                      Visto por:
                    </Text>
                    {loadingViewers ? (
                      <Text color="gray.400" fontSize="sm">Cargando...</Text>
                    ) : viewers.length === 0 ? (
                      <Text color="gray.400" fontSize="sm">Nadie ha visto esta historia aún.</Text>
                    ) : (
                      <Flex gap={2} flexWrap="wrap">
                        {viewers.map((viewer) => (
                          <Flex key={viewer.userId} alignItems="center" gap={2} mb={1}>
                            <Avatar src={viewer.profilePicURL || undefined} size="xs" />
                            <Text color="text" fontSize="sm">{viewer.username}</Text>
                          </Flex>
                        ))}
                      </Flex>
                    )}
                  </Box>
                )}
              </>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default StoriesBar;
