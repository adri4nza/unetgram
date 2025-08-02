import { Box, Avatar, Text, Flex, Modal, ModalOverlay, ModalContent, ModalBody, ModalCloseButton, useDisclosure, Image, IconButton, Progress } from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { ChevronLeftIcon, ChevronRightIcon, AddIcon } from "@chakra-ui/icons";
import { firestore, storage } from "../../firebase/firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { ref, uploadString, getDownloadURL } from "firebase/storage";
import useAuthStore from "../../store/authStore";
import useShowToast from "../../hooks/useShowToast";
import { getDocs, doc, getDoc, query, orderBy } from "firebase/firestore";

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

  useEffect(() => {
    const fetchStories = async () => {
      if (!authUser) return;
      setLoadingStories(true);
      // 1. Obtener la lista de seguidos y agregar el propio UID
      const userDoc = await getDoc(doc(firestore, "users", authUser.uid));
      const userData = userDoc.data();
      const following = userData?.following || [];
      const usersToFetch = [authUser.uid, ...following];
      // 2. Buscar historias de cada usuario seguido (y la tuya)
      const storiesArr = [];
      for (const uid of usersToFetch) {
        // Obtener username y foto de perfil SIEMPRE desde Firestore
        const userDocSnap = await getDoc(doc(firestore, "users", uid));
        const userData = userDocSnap.data();
        const username = userData?.username || userData?.displayName || "";
        const profilePic = userData?.profilePicURL || "";
        const q = query(collection(firestore, "stories", uid, "items"), orderBy("createdAt", "desc"));
        const snap = await getDocs(q);
        if (!snap.empty) {
          storiesArr.push({
            userId: uid,
            username,
            profilePic,
            isOwn: uid === authUser.uid,
            stories: snap.docs.map(doc => ({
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
    fetchStories();
  }, [authUser, isUploadOpen]);

  const selectedUser = selectedUserIdx !== null ? stories[selectedUserIdx] : null;
  const selectedStory = selectedUser ? selectedUser.stories[selectedStoryIdx] : null;

  return (
    <Box
      w="full"
      py={4}
      px={2}
      bg="black"
      borderBottomWidth={1}
      borderColor="gray.700"
      zIndex={10}
      boxShadow="md"
    >
      <Flex gap={4} overflowX="auto">
        {loadingStories ? (
          <Text color="white">Cargando historias...</Text>
        ) : (
          stories.map((user, idx) => (
            <Box key={user.userId} textAlign="center" position="relative">
              <Avatar
                src={user.profilePic || undefined}
                size="lg"
                border={user.isOwn ? "2px solid #3182ce" : "2px solid #fff"}
                boxShadow={user.isOwn ? "0 0 0 2px #3182ce" : "none"}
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
          ))
        )}
      </Flex>
      {/* Modal de subida de historia */}
      <Modal isOpen={isUploadOpen} onClose={handleUploadModalClose} isCentered size="sm">
        <ModalOverlay />
        <ModalContent bg="black" borderRadius="lg">
          <ModalCloseButton color="white" />
          <ModalBody p={4} display="flex" flexDirection="column" alignItems="center">
            <Text color="white" fontWeight="bold" mb={4}>Subir nueva historia</Text>
            <input type="file" accept="image/*,video/*" style={{ display: "none" }} id="story-upload-input" onChange={handleFileChange} />
            <label htmlFor="story-upload-input">
              <Box as="span" color="white" bg="blue.500" px={4} py={2} borderRadius="md" mb={4} _hover={{ bg: "blue.600" }} cursor="pointer">
                Seleccionar archivo
              </Box>
            </label>
            {previewUrl && (
              <Image src={previewUrl} alt="preview" maxH="250px" borderRadius="md" mb={4} />
            )}
            {previewUrl && (
              <Box as="button" color="white" bg="blue.500" px={4} py={2} borderRadius="md" _hover={{ bg: "blue.600" }} onClick={handleUploadStory} isLoading={isUploading} disabled={isUploading}>
                {isUploading ? "Subiendo..." : "Subir historia"}
              </Box>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>
      <Modal isOpen={isOpen} onClose={handleClose} isCentered size="md">
        <ModalOverlay />
        <ModalContent bg="black" borderRadius="lg" minW="350px">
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
                {/* Header: avatar, username, botón subir */}
                <Flex w="full" alignItems="center" justifyContent="space-between" mb={2} px={1}>
                  <Flex alignItems="center" gap={2}>
                    <Avatar src={selectedUser.profilePic || undefined} size="md" />
                    <Text color="white" fontWeight="bold">{selectedUser.username}</Text>
                  </Flex>
                  {selectedUser.isOwn && (
                    <IconButton
                      icon={<AddIcon />}
                      aria-label="Subir otra historia"
                      size="sm"
                      colorScheme="blue"
                      variant="ghost"
                      onClick={() => { setIsUploadOpen(true); handleClose(); }}
                      title="Subir otra historia"
                    />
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
                    color="white"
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
                    color="white"
                    _hover={{ bg: "whiteAlpha.300" }}
                  />
                </Box>
              </>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default StoriesBar;
