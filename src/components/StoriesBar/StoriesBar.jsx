import { Box, Text, Flex, useDisclosure } from "@chakra-ui/react";
import { useState, useEffect } from "react";
import useAuthStore from "../../store/authStore";
import useShowToast from "../../hooks/useShowToast";
import useStories from "../../hooks/useStories";
import StoryAvatar from "./StoryAvatar";
import StoryModal from "./StoryModal";
import StoryUploadModal from "./StoryUploadModal";

const StoriesBar = () => {
  const [selectedUserIdx, setSelectedUserIdx] = useState(null);
  const [selectedStoryIdx, setSelectedStoryIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [storyText, setStoryText] = useState("");
  const { isOpen, onOpen, onClose } = useDisclosure();
  const authUser = useAuthStore((state) => state.user);
  const showToast = useShowToast();

  // Usar hook para toda la lógica de historias
  const {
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
  } = useStories(authUser, showToast);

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
      const percent = Math.min((elapsed / 3000) * 100, 100);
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
    setStoryText("");
  };

  const handleUploadStory = async () => {
    if (!previewUrl || !authUser) return;
    await uploadStory(previewUrl, storyText);
    handleUploadModalClose();
  };

  const handleDeleteStory = async () => {
    if (!selectedUser || !selectedStory) return;
    if (!window.confirm("¿Seguro que quieres borrar esta historia?")) return;
    await deleteStory(selectedUser, selectedStory, handleClose);
  };

  // Registrar visualización de historia
  useEffect(() => {
    if (isOpen && selectedUser && selectedStory && authUser) {
      markStoryAsViewed(selectedUser, selectedStory);
    }
    // eslint-disable-next-line
  }, [isOpen, selectedUser, selectedStory, authUser]);

  // Obtener viewers de la historia seleccionada (solo si es tuya)
  useEffect(() => {
    if (isOpen && selectedUser && selectedStory && authUser && selectedUser.userId === authUser.uid) {
      fetchViewers(selectedUser, selectedStory);
    }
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
              <StoryAvatar
                isOwn={true}
                hasStories={false}
                onClick={() => setIsUploadOpen(true)}
                showAdd={true}
                label="Tu"
                profilePic={authUser.profilePicURL}
              />
            )}
            {stories.map((user, idx) => (
              <StoryAvatar
                key={user.userId}
                isOwn={user.isOwn}
                hasStories={user.stories.length > 0}
                onClick={() => {
                  if (user.isOwn) {
                    if (user.stories.length > 0) handleStoryClick(idx);
                    else setIsUploadOpen(true);
                  } else handleStoryClick(idx);
                }}
                showAdd={user.isOwn && user.stories.length === 0}
                label={user.isOwn ? "Tu" : user.username}
                profilePic={user.profilePic}
              />
            ))}
          </>
        )}
      </Flex>
      {/* Modal de subida de historia */}
      <StoryUploadModal
        isOpen={isUploadOpen}
        onClose={handleUploadModalClose}
        handleFileChange={handleFileChange}
        previewUrl={previewUrl}
        handleUploadStory={handleUploadStory}
        isUploading={isUploading}
        storyText={storyText}
        setStoryText={setStoryText}
      />
      <StoryModal
        isOpen={isOpen}
        onClose={handleClose}
        selectedUser={selectedUser}
        selectedStory={selectedStory}
        selectedStoryIdx={selectedStoryIdx}
        progress={progress}
        handlePrev={handlePrev}
        handleNext={handleNext}
        handleDeleteStory={handleDeleteStory}
        setIsUploadOpen={setIsUploadOpen}
        handleClose={handleClose}
        loadingViewers={loadingViewers}
        viewers={viewers}
      />
    </Box>
  );
};

export default StoriesBar;
