import { UserLock, UserRoundPlus } from "lucide-react";
import ActionCard from "./actionCard";
import { useState } from "react";
import AdminCreateUserForm from "../../components/forms/adminCreateUserForm";
import ChangePassword from "../../components/forms/changePassword";

const Setting = () => {
  const [addUser, setAddUser] = useState(false);
  const [changePassword, setChangePassword] = useState(false);
  const handleAddUser = () => {
    setAddUser(!addUser);
   
    setChangePassword(false);
  };
 
  const handleChangePassword = () => {
    setChangePassword(!changePassword);
    setAddUser(false);
   
  };
  return (
    <div className=" flex flex-col gap-4 py-8 px-6 md:py-10 md:px-8">
      <ActionCard
        icon={UserRoundPlus}
        title="Ajouter un utilisateur"
        view={handleAddUser}
        key={"Ajouter un utilisateur"}
      />

      <ActionCard
        icon={UserLock}
        title="Changer le mot de passe"
        view={handleChangePassword}
        key={"reset password"}
      />
      {addUser && <AdminCreateUserForm />}

      {changePassword && <ChangePassword />}
    </div>
  );
};

export default Setting;
