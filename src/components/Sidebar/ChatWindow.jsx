import { Box, Flex, Avatar, Text, IconButton, Spinner, Input } from "@chakra-ui/react";
import { ArrowBackIcon, ArrowForwardIcon } from "@chakra-ui/icons";
import { MdDelete, MdImage } from "react-icons/md";
import ChatMessage from "./ChatMessage";

const ChatWindow = ({
  authUser,
  selectedChat,
  showChat,
  handleDeleteChat,
  loadingMessages,
  messages,
  messagesEndRef,
  imageFile,
  imagePreview,
  uploadProgress,
  fileInputRef,
  handleImageChange,
  message,
  setMessage,
  handleSendMessage,
  setImageFile,
  setImagePreview,
  setShowChat
}) => (
  <Flex
    direction="column"
    justify="space-between"
    bg="card"
    borderRadius={8}
    p={4}
    border="1px solid"
    borderColor="border"
    flex={1}
    minH={0} // Permite que el contenido con overflowY se ajuste correctamente
    h="100%"
    maxH="100vh"
    display={{ base: showChat ? "flex" : "none", md: "flex" }}
    transition="all 0.3s"
  >
    <Box minH={0}>
      {selectedChat && (
        <Flex align="center" gap={3} mb={4}>
          {showChat && (
            <IconButton
              aria-label="Volver"
              icon={<ArrowBackIcon />}
              display={{ base: "flex", md: "none" }}
              size="sm"
              mr={2}
              onClick={() => setShowChat(false)}
            />
          )}
          <Avatar src={selectedChat.profilePicURL} size="md" />
          <Text fontWeight="bold" fontSize="lg" color="text">@{selectedChat.username}</Text>
          <IconButton
            aria-label="Eliminar chat"
            icon={<MdDelete />}
            colorScheme="red"
            variant="ghost"
            size="sm"
            onClick={handleDeleteChat}
            ml={2}
          />
        </Flex>
      )}
      <Box minH="200px" maxH={{ base: "40vh", md: "70vh" }} mb={4} overflowY="auto" display="flex" flexDirection="column">
        {loadingMessages ? (
          <Spinner size="lg" color="primary" thickness="4px" alignSelf="center" />
        ) : messages.length === 0 ? (
          <Text color="text">No hay mensajes aún.</Text>
        ) : (
          messages.map(msg => (
            <ChatMessage
              key={msg.id}
              message={msg}
              isOwn={msg.senderId === authUser.uid}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </Box>
    </Box>
    <Flex gap={2} alignItems="center">
      <IconButton
        aria-label="Adjuntar imagen"
        icon={<MdImage />}
        variant="ghost"
        colorScheme={imageFile ? "blue" : "gray"}
        onClick={() => fileInputRef.current.click()}
      />
      <input
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        ref={fileInputRef}
        onChange={handleImageChange}
      />
      {imagePreview && (
        <Box position="relative" maxW="80px" maxH="80px">
          <img src={imagePreview} alt="preview" style={{ maxWidth: "80px", maxHeight: "80px", borderRadius: 8 }} />
          <IconButton
            aria-label="Quitar imagen"
            size="xs"
            icon={<MdDelete />}
            position="absolute"
            top={0}
            right={0}
            zIndex={2}
            colorScheme="red"
            onClick={() => { setImageFile(null); setImagePreview(null); }}
          />
          {uploadProgress > 0 && uploadProgress < 100 && (
            <Box mt={1} fontSize="xs" color="text">Subiendo... {Math.round(uploadProgress)}%</Box>
          )}
        </Box>
      )}
      <Input
        placeholder="Escribe un mensaje..."
        value={message}
        onChange={e => setMessage(e.target.value)}
        bg="bg"
        color="text"
        borderColor="border"
        onKeyDown={e => { if (e.key === "Enter") handleSendMessage(); }}
        maxLength={200}
        disabled={!!imageFile}
      />
      <IconButton
        aria-label="Enviar"
        icon={<ArrowForwardIcon />}
        colorScheme="blue"
        onClick={handleSendMessage}
        disabled={!!imageFile && !imagePreview}
      />
      <Text fontSize="xs" color={message.length > 200 * 0.8 ? "red.400" : "gray.400"} minW={"60px"} textAlign="right">
        {message.length}/200
      </Text>
    </Flex>
  </Flex>
);

export default ChatWindow;
