import { useState } from "react";
import {
  Box,
  Heading,
  Input,
  Button,
  VStack,
  Spinner,
  Text
} from "@chakra-ui/react";
import useGetAllUsers from "../../hooks/useGetAllUsers";
import SuggestedUser from "../../components/SuggestedUsers/SuggestedUser";

const UsersSearchPage = () => {
  const [query, setQuery] = useState("");
  const { users: allUsers, isLoading } = useGetAllUsers();

  const filteredUsers = query
    ? allUsers.filter(user =>
        user.username.toLowerCase().includes(query.toLowerCase())
      )
    : allUsers;

  return (
    <Box maxW="500px" mx="auto" mt={8} p={4} bg="card" borderRadius={8} border="1px solid" borderColor="border">
      <Heading size="md" mb={4}>Buscar usuarios</Heading>
      <Input
        placeholder="Buscar por nombre de usuario..."
        value={query}
        onChange={e => setQuery(e.target.value)}
        mb={4}
      />
      {isLoading && <Spinner />}
      {filteredUsers && filteredUsers.length > 0 ? (
        <VStack align="stretch" spacing={3} mt={4}>
          {filteredUsers.map(user => (
            <SuggestedUser user={user} key={user.uid} />
          ))}
        </VStack>
      ) : !isLoading && (
        <Text color="gray.400" mt={4}>No se encontraron usuarios.</Text>
      )}
    </Box>
  );
};

export default UsersSearchPage;
