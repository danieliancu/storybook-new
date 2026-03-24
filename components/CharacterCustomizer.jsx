"use client";

import { useEffect, useState } from "react";

import BookPreview from "@/components/BookPreview";
import CharacterEditorPanel from "@/components/CharacterEditorPanel";
import { getBookDefinition, resolveBookPreview } from "@/lib/storybook";

const CATEGORY_ID = "dino-adventures";
const BOOK_ID = "in-lumea-dinozaurilor";
const CHARACTER_ID = "main-child";

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Nu am putut citi fotografia selectată."));

    reader.readAsDataURL(file);
  });
}

function getEmptyGeneratedCharacters() {
  return {
    [CHARACTER_ID]: {
      variants: {}
    }
  };
}

function getActiveTemplates(gender) {
  const book = getBookDefinition(CATEGORY_ID, BOOK_ID);
  const variants = book?.characters?.[CHARACTER_ID]?.templateVariants || {};

  return Object.values(variants).map((variant) => ({
    variantId: variant.id,
    label: variant.label,
    path: variant.imageByGender[gender === "female" ? "female" : "male"]
  }));
}

export default function CharacterCustomizer() {
  const [characterSelections, setCharacterSelections] = useState({
    name: "Marian",
    gender: "male",
    age: "7"
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [warnings, setWarnings] = useState([]);
  const [generatedJson, setGeneratedJson] = useState(null);
  const [generatedCharacters, setGeneratedCharacters] = useState(getEmptyGeneratedCharacters());
  const [versionId, setVersionId] = useState("");

  useEffect(() => {
    setGeneratedCharacters(getEmptyGeneratedCharacters());
    setVersionId("");
    setGeneratedJson(null);
    setWarnings([]);
    setError("");
    setSuccessMessage("");
    setStatus("idle");
  }, [characterSelections.gender, photoFile]);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!photoFile) {
      setStatus("error");
      setError("Încarcă o fotografie clară a copilului înainte de generare.");
      return;
    }

    setError("");
    setSuccessMessage("");
    setWarnings([]);
    setGeneratedJson(null);
    setGeneratedCharacters(getEmptyGeneratedCharacters());
    setVersionId("");

    try {
      setStatus("uploading");

      const formData = new FormData();
      formData.append("categoryId", CATEGORY_ID);
      formData.append("bookId", BOOK_ID);
      formData.append("characterId", CHARACTER_ID);
      formData.append("name", characterSelections.name.trim());
      formData.append("gender", characterSelections.gender);
      formData.append("age", characterSelections.age);
      formData.append("photo", photoFile);

      setStatus("extracting");

      const extractResponse = await fetch("/api/character/extract", {
        method: "POST",
        body: formData
      });

      const extractData = await extractResponse.json();

      if (!extractResponse.ok) {
        throw new Error(extractData.error || "Extragerea trăsăturilor a eșuat.");
      }

      const referencePhotoDataUrl = await readFileAsDataUrl(photoFile);

      setWarnings(extractData.warnings || []);
      setGeneratedJson(extractData.amendedCharacterJson);
      setStatus("generating");

      const generateResponse = await fetch("/api/character/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          categoryId: CATEGORY_ID,
          bookId: BOOK_ID,
          characterId: CHARACTER_ID,
          name: characterSelections.name.trim(),
          gender: characterSelections.gender,
          age: Number(characterSelections.age),
          amendedCharacterJson: extractData.amendedCharacterJson,
          referencePhotoDataUrl
        })
      });

      const generateData = await generateResponse.json();

      if (!generateResponse.ok) {
        throw new Error(generateData.error || "Generarea imaginilor a eșuat.");
      }

      setGeneratedCharacters(generateData.generatedCharacters || getEmptyGeneratedCharacters());
      setVersionId(generateData.versionId);
      setSuccessMessage("Imaginile finale și metadata personajului au fost salvate în /public/generated pe carte și versiune.");
      setStatus("success");
    } catch (submissionError) {
      setStatus("error");
      setError(submissionError.message);
    }
  }

  function updateSelection(key, value) {
    setCharacterSelections((current) => ({
      ...current,
      [key]: value
    }));
  }

  const preview = resolveBookPreview({
    categoryId: CATEGORY_ID,
    bookId: BOOK_ID,
    characterSelections,
    generatedCharacters
  });

  const activeTemplates = getActiveTemplates(characterSelections.gender).map((template) => ({
    ...template,
    path: versionId
      ? generatedCharacters?.[CHARACTER_ID]?.variants?.[template.variantId]?.imagePath || template.path
      : template.path
  }));

  return (
    <main className="page-shell">
      <CharacterEditorPanel
        characterSelections={characterSelections}
        status={status}
        error={error}
        successMessage={successMessage}
        warnings={warnings}
        generatedJson={generatedJson}
        activeTemplates={activeTemplates}
        onSubmit={handleSubmit}
        onNameChange={(value) => updateSelection("name", value)}
        onAgeChange={(value) => updateSelection("age", value)}
        onGenderChange={(value) => updateSelection("gender", value)}
        onPhotoChange={setPhotoFile}
        isBusy={status === "extracting" || status === "generating" || status === "uploading"}
      />
      <BookPreview preview={preview} />
    </main>
  );
}
