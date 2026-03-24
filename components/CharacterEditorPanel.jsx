"use client";

const STATUS_LABELS = {
  idle: "Completează datele și încarcă o fotografie clară a copilului.",
  uploading: "Se trimite fotografia către server...",
  extracting: "AI-ul analizează trăsăturile feței și amendează JSON-ul.",
  generating: "Se generează personajele pentru toate variantele cărții.",
  success: "Personajele au fost generate și salvate local.",
  error: "Generarea s-a oprit cu eroare."
};

export default function CharacterEditorPanel({
  characterSelections,
  status,
  error,
  successMessage,
  warnings,
  generatedJson,
  activeTemplates,
  onSubmit,
  onNameChange,
  onAgeChange,
  onGenderChange,
  onPhotoChange,
  isBusy
}) {
  return (
    <section className="control-panel">
      <form className="panel-card panel-form" onSubmit={onSubmit}>
        <div className="field-block">
          <h2 className="panel-heading">Panou personalizare personaj</h2>
          <p className="panel-copy">
            Cartea este randată din configurație declarativă, iar personajul principal este propagat
            automat în toate spreadurile și variantele unde apare.
          </p>
        </div>

        <div className="field-row">
          <label className="field-block" htmlFor="name">
            <span className="field-label">Nume</span>
            <input
              id="name"
              className="text-input"
              type="text"
              value={characterSelections.name}
              maxLength={50}
              onChange={(event) => onNameChange(event.target.value)}
            />
          </label>

          <label className="field-block" htmlFor="age">
            <span className="field-label">Vârsta</span>
            <input
              id="age"
              className="number-input"
              type="number"
              min="1"
              max="12"
              value={characterSelections.age}
              onChange={(event) => onAgeChange(event.target.value)}
            />
          </label>
        </div>

        <div className="field-row">
          <label className="field-block" htmlFor="gender">
            <span className="field-label">Sex</span>
            <select
              id="gender"
              className="select-input"
              value={characterSelections.gender}
              onChange={(event) => onGenderChange(event.target.value)}
            >
              <option value="male">Băiat</option>
              <option value="female">Fată</option>
            </select>
          </label>

          <label className="field-block" htmlFor="photo">
            <span className="field-label">Poza copilului</span>
            <input
              id="photo"
              className="file-input"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(event) => onPhotoChange(event.target.files?.[0] || null)}
            />
          </label>
        </div>

        <div className="form-actions">
          <button className="generate-button" type="submit" disabled={isBusy}>
            {isBusy ? "Se generează..." : "Generează personajele cărții"}
          </button>
          <p className="status-text">{STATUS_LABELS[status]}</p>
        </div>

        {error ? <p className="error-box">{error}</p> : null}
        {successMessage ? <p className="success-box">{successMessage}</p> : null}
      </form>

      <aside className="panel-card details-card">
        <section className="details-section">
          <p className="details-eyebrow">Template-uri active</p>
          <ul className="template-list">
            {activeTemplates.map((template) => (
              <li className="template-item" key={template.variantId}>
                {template.label}: {template.path}
              </li>
            ))}
          </ul>
        </section>

        <section className="details-section">
          <h3 className="json-title">Warning-uri AI</h3>
          {warnings.length ? (
            <ul className="warning-list">
              {warnings.map((warning) => (
                <li className="warning-item" key={warning}>
                  {warning}
                </li>
              ))}
            </ul>
          ) : (
            <p className="panel-copy">Warning-urile generate de AI vor apărea aici.</p>
          )}
        </section>

        <section className="details-section">
          <h3 className="json-title">JSON amendat</h3>
          <textarea
            className="json-output"
            readOnly
            value={generatedJson ? JSON.stringify(generatedJson, null, 2) : "JSON-ul final apare aici după etapa de extracție."}
          />
        </section>
      </aside>
    </section>
  );
}
