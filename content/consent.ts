const nbsp = " ";

export const consentContent = {
  manageLabel: "Gérer les témoins",
  privacyLink: { label: "Politique de confidentialité", href: "/politique-de-confidentialite" },
  banner: {
    label: "Consentement aux témoins",
    title: "Votre vie privée",
    description: `Nous utilisons des témoins essentiels au fonctionnement du site. Avec votre accord, nous utilisons aussi des témoins publicitaires de Google${nbsp}Ads pour mesurer l’efficacité de nos annonces. Vous pouvez changer d’avis en tout temps.`,
    acceptAll: "Tout accepter",
    rejectAll: "Tout refuser",
    customize: "Personnaliser",
  },
  preferences: {
    title: "Préférences de témoins",
    acceptAll: "Tout accepter",
    rejectAll: "Tout refuser",
    save: "Enregistrer mes choix",
    close: "Fermer",
    intro:
      "Choisissez les témoins que vous acceptez. Votre choix est conservé sur cet appareil et vous pouvez le modifier en tout temps avec le lien « Gérer les témoins » au bas de chaque page.",
    necessary: {
      title: "Témoins essentiels",
      description:
        "Nécessaires au fonctionnement du site, par exemple pour mémoriser vos choix de témoins. Ils ne peuvent pas être désactivés.",
    },
    advertising: {
      title: `Publicité (Google${nbsp}Ads)`,
      description: `Permettent à Google de mesurer l’efficacité de nos annonces, par exemple lorsqu’un clic sur une annonce mène à l’envoi du formulaire de contact, et d’adapter les annonces présentées. Ces témoins sont déposés par Google${nbsp}LLC et les données peuvent être traitées aux États-Unis.`,
    },
    more: {
      title: "Plus d’information",
      description: "Pour en savoir plus sur la façon dont nous traitons vos renseignements personnels, consultez notre",
    },
  },
} as const;
