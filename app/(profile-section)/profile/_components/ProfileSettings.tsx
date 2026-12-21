"use client";
import type { SafeUser } from "@/lib/users";
import React, { useState } from "react";
import GenderRadio from "./GenderRadio";
import { updateUser } from "@/actions/user.action";
import { useActionFeedback } from "@/hooks/use-action-feedback";
import EditableField from "./EditableField";

type Props = {
  user: SafeUser;
};

const ProfileSettings = ({ user }: Props) => {
  const report = useActionFeedback();
  const { name, email, phone, gender } = user;
  const [nameInput, setNameInput] = useState(name);
  const [emailInput, setEmailInput] = useState(email);
  const [phoneInput, setPhoneInput] = useState(phone);
  const [genderInput, setGenderInput] = useState<"MALE" | "FEMALE" | null>(
    gender,
  );

  const [isLoading, setIsLoading] = useState(false);

  const [isEditing, setIsEditing] = useState({
    name: false,
    email: false,
    phone: false,
    gender: false,
  });

  type Field = keyof typeof isEditing;

  const resetField: Record<Field, () => void> = {
    name: () => setNameInput(name),
    email: () => setEmailInput(email),
    phone: () => setPhoneInput(phone),
    gender: () => setGenderInput(gender),
  };

  const toggleEdit = (field: Field) => {
    // Cancelling puts the saved value back
    if (isEditing[field]) resetField[field]();
    setIsEditing((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  // Saves one field at a time, so an unsaved or invalid value elsewhere on the
  // page neither blocks this save nor sneaks in with it.
  const handleSave = async (field: Field) => {
    const values = {
      name: { name: nameInput ?? "" },
      email: { email: emailInput },
      phone: { phone: phoneInput ?? "" },
      gender: { gender: genderInput },
    }[field];

    setIsLoading(true);
    const ok = report(await updateUser(values));
    setIsLoading(false);
    if (ok) setIsEditing((prev) => ({ ...prev, [field]: false }));
  };

  return (
    <div className="flex h-full w-full flex-col gap-10">
      <EditableField
        label="Name"
        value={nameInput || ""}
        isEditing={isEditing.name}
        onEditToggle={() => toggleEdit("name")}
        onSave={() => handleSave("name")}
        onChange={setNameInput}
        isLoading={isLoading}
      />
      <EditableField
        label="Email"
        value={emailInput}
        isEditing={isEditing.email}
        onEditToggle={() => toggleEdit("email")}
        onSave={() => handleSave("email")}
        onChange={setEmailInput}
        isLoading={isLoading}
      />
      <EditableField
        label="Phone"
        value={phoneInput || ""}
        isEditing={isEditing.phone}
        onEditToggle={() => toggleEdit("phone")}
        onSave={() => handleSave("phone")}
        onChange={setPhoneInput}
        isLoading={isLoading}
      />
      <GenderRadio
        selectedGender={genderInput}
        onChange={(newGender) => setGenderInput(newGender)}
        disabled={!isEditing.gender}
        isEditing={isEditing.gender}
        onEditToggle={() => toggleEdit("gender")}
        onSave={() => handleSave("gender")}
        isLoading={isLoading}
      />
    </div>
  );
};

export default ProfileSettings;
