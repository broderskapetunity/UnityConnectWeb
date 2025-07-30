import Image from "next/image";
import Link from "next/link";

const MemberCard = ({ id, data, handleTagClick }) => {
  const {
    firstName,
    lastName,
    admissionDate,
    status,
    mail: email,
    mail_hide,
    study,
    boardRole,
    properties,
  } = data; // Ekstraher verdier fra data

  // Sjekk om properties er en liste eller streng, og normaliser det til en liste
  const propertiesList = Array.isArray(properties)
    ? properties
    : properties
    ? properties.split(",").map((property) => property.trim())
    : [];

  // Begrens antall egenskaper som vises til 6
  const limitedPropertiesList = propertiesList.slice(0, 6);
  const hasMoreProperties = propertiesList.length > 6;

  return (
    <div className="prompt_card shadow-md rounded-lg p-4 transition hover:shadow-lg bg-white/70">
      <div className="flex justify-between items-start gap-5">
        <Link href={`/connect/profile/${id}`}>
          <div
            className="flex-1 flex justify-start items-center gap-3 cursor-pointer"
          >
            <Image
              src={data.profilePicture || "/assets/images/logo_black.svg"}
              alt="user_image"
              width={40}
              height={40}
              className="rounded-full object-contain image_profile_card"
            />

      <div className="flex flex-col text-black">
        <h3 className="font-satoshi font-semibold text-gray-900 text-sm sm:text-base">
          {firstName} {lastName}
        </h3>
        {boardRole && (
          <p className="text-xs sm:text-sm text-gray-600">{boardRole}</p>
        )}
        {!mail_hide && (
          <p className="font-inter text-xs sm:text-sm text-gray-500">
            {email}
          </p>
        )}
            </div>
          </div>
        </Link>
      </div>
      <p className="text-black mt-2 text-sm sm:text-base">
        <span className="font-medium">{status}</span>, {admissionDate}, {study}
      </p>
      <div className="flex flex-wrap justify-start items-center gap-3 text-black pt-3">
        {limitedPropertiesList.length > 0 ? (
          <>
            {limitedPropertiesList.map((property, index) => (
              <p
                className="text-xs sm:text-sm text-gray-900 border border-gray-300 p-1 rounded font-inter bg-gray-50 cursor-pointer hover:bg-gray-200 transition"
                key={index}
                onClick={() => handleTagClick && handleTagClick(property)}
              >
                #{property}
              </p>
            ))}
            {hasMoreProperties && (
              <p className="text-xs sm:text-sm text-gray-900">...</p>
            )}
          </>
        ) : (
          <p className="text-xs sm:text-sm text-gray-500"></p>
        )}
      </div>
    </div>
  );
};

export default MemberCard;
