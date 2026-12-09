export default function ProfilePicker({ profiles, profileId, selectProfile, disabled }) {
  return (
    <label>
      Interview profile
      <select value={profileId} disabled={disabled} onChange={(e) => selectProfile(e.target.value)}>
        {profiles.map((p) => (
          <option key={p._id} value={p._id}>
            {p.role} ({p.experienceLevel})
          </option>
        ))}
      </select>
    </label>
  );
}
