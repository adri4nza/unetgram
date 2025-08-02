import { Box, Input, List, ListItem, Box as ChakraBox } from "@chakra-ui/react";
import { useRef, useState } from "react";
import useGetFollowingUsers from "../../hooks/useGetFollowingUsers";

const MentionInput = ({ value, onChange, placeholder = "", inputProps = {} }) => {
  const { followingUsers } = useGetFollowingUsers();
  const inputRef = useRef(null);
  const [mentionQuery, setMentionQuery] = useState("");
  const [showMentions, setShowMentions] = useState(false);
  const [mentionStart, setMentionStart] = useState(null);

  const handleInputChange = (e) => {
    const val = e.target.value;
    onChange(val);
    const cursor = e.target.selectionStart;
    const textUntilCursor = val.slice(0, cursor);
    const match = /(^|\s)@(\w*)$/.exec(textUntilCursor);
    if (match) {
      setShowMentions(true);
      setMentionQuery(match[2]);
      setMentionStart(match.index + match[1].length);
    } else {
      setShowMentions(false);
      setMentionQuery("");
      setMentionStart(null);
    }
  };

  const handleSelectMention = (username) => {
    if (mentionStart !== null) {
      let before, after;
      if (inputRef.current && typeof inputRef.current.selectionStart === "number") {
        before = value.slice(0, mentionStart);
        after = value.slice(inputRef.current.selectionStart);
      } else {
        before = value;
        after = "";
      }
      // Solo insertar el username, el @ ya está en el texto
      const newValue = before + username + " " + after;
      onChange(newValue);
      setShowMentions(false);
      setMentionQuery("");
      setMentionStart(null);
      setTimeout(() => {
        if (inputRef.current) inputRef.current.focus();
      }, 0);
    }
  };

  return (
    <Box position="relative" w="full">
      <Input
        ref={inputRef}
        value={value}
        onChange={handleInputChange}
        placeholder={placeholder}
        autoComplete="off"
        {...inputProps}
      />
      {showMentions && followingUsers.length > 0 && (
        <ChakraBox position="absolute" bg="card" border="1px solid" borderColor="border" borderRadius={8} mt={1} zIndex={10} maxH="150px" overflowY="auto" w="full">
          <List>
            {followingUsers.filter(u => u.username.toLowerCase().includes(mentionQuery.toLowerCase())).map(u => (
              <ListItem key={u.uid} px={3} py={2} cursor="pointer" _hover={{ bg: "hover" }} onClick={() => handleSelectMention(u.username)}>
                <b>@{u.username}</b> <span style={{ color: "gray" }}>{u.fullName}</span>
              </ListItem>
            ))}
          </List>
        </ChakraBox>
      )}
    </Box>
  );
};

export default MentionInput;
