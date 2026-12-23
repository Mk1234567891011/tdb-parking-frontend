export type Language = 'en' | 'ml'

export interface TranslationDictionary {
  skipToMain: string
  header: {
    boardName: string
    portalSubtitle: string
    primaryNavLabel: string
    bookParking: string
    myBookings: string
    languageSwitchLabel: string
    english: string
    malayalam: string
  }
  footer: {
    brand: string
    tagline: string
  }
  home: {
    eyebrow: string
    title: string
    subtitle: string
    trustInstantPass: string
    trustIstVerified: string
    trustFreeCancel: string
  }
  bookingFlow: {
    progressLabel: string
    vehicleFilterLabel: string
    vehicleFilterAll: string
    stepShort1: string
    stepShort2: string
    stepShort3: string
    stepShort4: string
    summaryTitle: string
    summaryGround: string
    summaryDate: string
    summaryWindow: string
    summaryRate: string
    summaryCancelNote: string
    step1: string
    step2: string
    step3: string
    step4: string
    loadingGrounds: string
    noGrounds: string
    loadingWindows: string
    noWindows: string
    availableOnlyFilter: string
    windowsAvailableSummary: (available: number, total: number) => string
    noAvailableWindows: string
    selectedBadge: string
    totalCapacity: (count: number) => string
    distanceFromTemple: (km: number) => string
    today: string
    startsAt: (time: string) => string
    spacesRemaining: (count: number) => string
    feePerSpace: (fee: number) => string
    status: {
      available: string
      full: string
      started: string
      closed: string
    }
    selectedSlotSummary: (groundName: string) => string
    pilgrimName: string
    pilgrimNamePlaceholder: string
    phoneNumber: string
    phoneNumberPlaceholder: string
    vehicleCategory: string
    spacesCount: string
    decreaseSpaces: string
    increaseSpaces: string
    vehicleLegend: (count: number) => string
    vehicleRegLabel: (index: number) => string
    vehicleRegPlaceholder: string
    totalFee: string
    confirmButton: string
    payOnlineDemoButton: string
    retryButton: string
    submittingButton: string
    confirmationBadge: string
    referenceLabel: (code: string) => string
    totalPaid: string
    parkingGround: string
    dateAndWindow: string
    pilgrimLabel: string
    spacesAndCategory: string
    registeredVehicles: string
    updatedAvailability: string
    arrivalInstructions: string
    printPass: string
    copyReference: string
    copiedReference: string
    qrPassCaption: string
    paymentIdLabel: string
    bookAnother: string
    bookingConfirmedAnnouncement: (ref: string, ground: string) => string
    validation: {
      pilgrimName: string
      phoneNumber: string
      spacesMin: string
      insufficientCapacity: (remaining: number) => string
      vehicleMin: (index: number) => string
      vehicleUnique: (index: number) => string
    }
  }
  myBookings: {
    title: string
    subtitle: string
    phoneLabel: string
    phonePlaceholder: string
    searchButton: string
    searchingButton: string
    searchingState: string
    emptyResult: (phone: string) => string
    emptyPrompt: string
    filterLabel: string
    filterAll: string
    filterConfirmed: string
    filterCancelled: string
    invalidPhone: string
    confirmedBadge: string
    cancelledBadge: string
    parkingGround: string
    dateAndStartTime: string
    startsAt: (time: string) => string
    spacesAndFee: string
    vehicleNumbers: string
    cancelledOn: (date: string, time: string) => string
    cancelledDefault: string
    startedUnavailable: string
    eligibleNote: string
    cancelButton: string
    cancellingButton: string
    cancelDialogTitle: string
    cancelDialogMessage: (ref: string) => string
    cancelDialogKeep: string
    cancelDialogConfirm: string
    cancelledAnnouncement: (ref: string) => string
    foundAnnouncement: (count: number) => string
  }
  common: {
    tryAgain: string
    loading: string
  }
  notFound: {
    title: string
    subtitle: string
    returnHome: string
  }
  paymentModal: {
    title: string
    subtitle: string
    amountLabel: string
    methodsLabel: string
    upiTab: string
    cardTab: string
    netbankingTab: string
    upiHint: string
    cardHint: string
    netbankingHint: string
    payButton: (amount: number) => string
    processing: string
    simulateFail: string
    cancel: string
    failedError: string
  }
}

export const translations: Record<Language, TranslationDictionary> = {
  en: {
    skipToMain: 'Skip to main content',
    header: {
      boardName: 'Travancore Devaswom Board',
      portalSubtitle: 'Pilgrim Vehicle Parking Booking Portal',
      primaryNavLabel: 'Primary navigation',
      bookParking: 'Book Parking',
      myBookings: 'My Bookings',
      languageSwitchLabel: 'Language selection',
      english: 'English',
      malayalam: 'മലയാളം',
    },
    footer: {
      brand: 'Travancore Devaswom Board — Pilgrim Vehicle Parking Portal',
      tagline: 'Official Pilgrim Parking Service · All times in IST (Asia/Kolkata)',
    },
    home: {
      eyebrow: 'Official Pilgrim Parking Service',
      title: 'Pilgrim Vehicle Parking Portal',
      subtitle:
        'Select a Travancore Devaswom Board parking ground, date, and time window to reserve your pilgrim parking spaces.',
      trustInstantPass: 'Instant Digital Pass',
      trustIstVerified: 'IST Timezone Verified',
      trustFreeCancel: 'Free Cancel Before Slot',
    },
    bookingFlow: {
      progressLabel: 'Booking steps',
      vehicleFilterLabel: 'Filter parking grounds by vehicle type',
      vehicleFilterAll: 'All Vehicles',
      stepShort1: 'Ground',
      stepShort2: 'Date',
      stepShort3: 'Time Slot',
      stepShort4: 'Details',
      summaryTitle: 'Reservation Summary',
      summaryGround: 'Ground',
      summaryDate: 'Date',
      summaryWindow: 'Time Window',
      summaryRate: 'Rate per Space',
      summaryCancelNote:
        'Free cancellation available anytime before the parking window start time.',
      step1: '1. Select Parking Ground',
      step2: '2. Select Date',
      step3: '3. Choose Parking Window',
      step4: '4. Enter Pilgrim & Vehicle Details',
      loadingGrounds: 'Loading parking grounds...',
      noGrounds: 'No parking grounds are currently available.',
      loadingWindows: 'Loading parking windows...',
      noWindows: 'No parking windows found for the selected ground and date.',
      availableOnlyFilter: 'Available Only',
      windowsAvailableSummary: (available, total) =>
        `${available} of ${total} slots available`,
      noAvailableWindows:
        'All parking windows for this date are full or already started.',
      selectedBadge: 'Selected',
      totalCapacity: (count) => `Total capacity: ${count} spaces`,
      distanceFromTemple: (km) => `${km} km from temple`,
      today: 'Today',
      startsAt: (time) => `Starts at ${time}`,
      spacesRemaining: (count) =>
        `${count} ${count === 1 ? 'space' : 'spaces'} remaining`,
      feePerSpace: (fee) => `₹${fee} / space`,
      status: {
        available: 'Available',
        full: 'Full',
        started: 'Already Started',
        closed: 'Closed',
      },
      selectedSlotSummary: (groundName) => `Selected Slot: ${groundName}`,
      pilgrimName: 'Pilgrim Name',
      pilgrimNamePlaceholder: 'e.g. Arjun Nair',
      phoneNumber: 'Phone Number',
      phoneNumberPlaceholder: 'e.g. 9876543210',
      vehicleCategory: 'Vehicle Category',
      spacesCount: 'Number of Spaces',
      decreaseSpaces: 'Decrease number of spaces',
      increaseSpaces: 'Increase number of spaces',
      vehicleLegend: (count) =>
        `Vehicle Registration Numbers (${count} ${count === 1 ? 'space' : 'spaces'})`,
      vehicleRegLabel: (index) => `Vehicle ${index} Registration Number`,
      vehicleRegPlaceholder: 'e.g. KL-01-AB-1234',
      totalFee: 'Total Fee:',
      confirmButton: 'Confirm Parking Booking',
      payOnlineDemoButton: 'Pay Online (Demo UPI / Card)',
      retryButton: 'Retry Booking',
      submittingButton: 'Confirming Booking...',
      confirmationBadge: 'Booking Confirmed',
      referenceLabel: (code) => `Reference: ${code}`,
      totalPaid: 'Total Paid',
      parkingGround: 'Parking Ground',
      dateAndWindow: 'Date & Window',
      pilgrimLabel: 'Pilgrim',
      spacesAndCategory: 'Spaces & Vehicle Category',
      registeredVehicles: 'Registered Vehicles',
      updatedAvailability: 'Updated window availability:',
      arrivalInstructions:
        'Please arrive at least 15 minutes before your window start time and present this pass with your vehicle registration.',
      printPass: 'Print / Save Pass',
      copyReference: 'Copy Reference',
      copiedReference: 'Copied!',
      qrPassCaption: 'Present this QR pass at the parking gate',
      paymentIdLabel: 'Demo Payment ID',
      bookAnother: 'Book Another Slot',
      bookingConfirmedAnnouncement: (ref, ground) =>
        `Booking confirmed. Reference ${ref} at ${ground}.`,
      validation: {
        pilgrimName: 'Pilgrim name must be at least 2 characters.',
        phoneNumber: 'Enter a valid 10 to 15 digit phone number.',
        spacesMin: 'Number of spaces must be at least 1.',
        insufficientCapacity: (remaining) =>
          `Only ${remaining} space(s) remaining in this window.`,
        vehicleMin: (index) =>
          `Enter a valid registration number for Vehicle ${index} (min 4 characters).`,
        vehicleUnique: (index) =>
          `Vehicle ${index} registration number must be unique.`,
      },
    },
    myBookings: {
      title: 'My Bookings',
      subtitle:
        'Search your pilgrim parking reservations by phone number. All dates and times are shown in IST (Asia/Kolkata).',
      phoneLabel: 'Pilgrim Phone Number',
      phonePlaceholder: 'e.g. 9876543210',
      searchButton: 'Search Bookings',
      searchingButton: 'Searching...',
      searchingState: 'Searching bookings...',
      emptyResult: (phone) => `No bookings found for phone number ${phone}.`,
      emptyPrompt:
        'Enter the phone number used during booking to view or manage your parking passes.',
      filterLabel: 'Filter bookings by status',
      filterAll: 'All',
      filterConfirmed: 'Confirmed',
      filterCancelled: 'Cancelled',
      invalidPhone: 'Enter a valid 10 to 15 digit phone number.',
      confirmedBadge: 'Confirmed',
      cancelledBadge: 'Cancelled',
      parkingGround: 'Parking Ground',
      dateAndStartTime: 'Date & Start Time (IST)',
      startsAt: (time) => `Starts at ${time}`,
      spacesAndFee: 'Spaces & Fee',
      vehicleNumbers: 'Vehicle Numbers',
      cancelledOn: (date, time) => `Cancelled on ${date} at ${time}`,
      cancelledDefault: 'Booking cancelled.',
      startedUnavailable:
        'Cancellation unavailable: this parking window has already started.',
      eligibleNote: 'Eligible for cancellation before window start time.',
      cancelButton: 'Cancel Booking',
      cancellingButton: 'Cancelling...',
      cancelDialogTitle: 'Cancel Parking Booking?',
      cancelDialogMessage: (ref) =>
        `Are you sure you want to cancel booking ${ref}? Your reserved parking spaces will be released immediately.`,
      cancelDialogKeep: 'Keep Booking',
      cancelDialogConfirm: 'Confirm Cancellation',
      cancelledAnnouncement: (ref) => `Booking ${ref} has been cancelled.`,
      foundAnnouncement: (count) =>
        `Found ${count} ${count === 1 ? 'booking' : 'bookings'}.`,
    },
    common: {
      tryAgain: 'Try Again',
      loading: 'Loading...',
    },
    notFound: {
      title: 'Page Not Found',
      subtitle: 'The requested route does not exist in this portal.',
      returnHome: 'Return to Home',
    },
    paymentModal: {
      title: 'TDB Simulated Payment Gateway',
      subtitle: '100% Mock Demo Checkout · No real money or credentials used',
      amountLabel: 'Payable Amount',
      methodsLabel: 'Select demo payment method',
      upiTab: 'UPI',
      cardTab: 'Card',
      netbankingTab: 'Netbanking',
      upiHint: 'Instant simulated UPI approval (e.g. GPay / PhonePe / BHIM)',
      cardHint: 'Simulated RuPay / Visa / Mastercard test authorization',
      netbankingHint: 'Simulated Kerala / SBI / Federal Bank demo gateway',
      payButton: (amount) => `Pay ₹${amount} (Demo)`,
      processing: 'Authorizing Demo Payment...',
      simulateFail: 'Simulate Failure',
      cancel: 'Cancel',
      failedError:
        'Simulated payment was declined. Please retry or choose another method.',
    },
  },
  ml: {
    skipToMain: 'പ്രധാന ഉള്ളടക്കത്തിലേക്ക് പോകുക',
    header: {
      boardName: 'തിരുവിതാംകൂർ ദേവസ്വം ബോർഡ്',
      portalSubtitle: 'തീർത്ഥാടക വാഹന പാർക്കിംഗ് ബുക്കിംഗ് പോർട്ടൽ',
      primaryNavLabel: 'പ്രധാന നാവിഗേഷൻ',
      bookParking: 'പാർക്കിംഗ് ബുക്ക് ചെയ്യുക',
      myBookings: 'എന്റെ ബുക്കിംഗുകൾ',
      languageSwitchLabel: 'ഭാഷ തിരഞ്ഞെടുക്കുക',
      english: 'English',
      malayalam: 'മലയാളം',
    },
    footer: {
      brand: 'തിരുവിതാംകൂർ ദേവസ്വം ബോർഡ് — തീർത്ഥാടക വാഹന പാർക്കിംഗ് പോർട്ടൽ',
      tagline: 'തീർത്ഥാടക പാർക്കിംഗ് സേവനം · എല്ലാ സമയവും IST (Asia/Kolkata)',
    },
    home: {
      eyebrow: 'ഔദ്യോഗിക തീർത്ഥാടക പാർക്കിംഗ് സേവനം',
      title: 'തീർത്ഥാടക വാഹന പാർക്കിംഗ് പോർട്ടൽ',
      subtitle:
        'പാർക്കിംഗ് സ്ഥലങ്ങൾ ബുക്ക് ചെയ്യുന്നതിന് ദേവസ്വം ബോർഡ് പാർക്കിംഗ് ഗ്രൗണ്ട്, തീയതി, സമയം എന്നിവ തിരഞ്ഞെടുക്കുക.',
      trustInstantPass: 'ഉടൻ ഡിജിറ്റൽ പാസ്',
      trustIstVerified: 'IST സമയം ഉറപ്പാക്കിയത്',
      trustFreeCancel: 'സൗജന്യ റദ്ദാക്കൽ',
    },
    bookingFlow: {
      progressLabel: 'ബുക്കിംഗ് ഘട്ടങ്ങൾ',
      vehicleFilterLabel: 'വാഹന വിഭാഗം അനുസരിച്ച് തിരയുക',
      vehicleFilterAll: 'എല്ലാ വാഹനങ്ങളും',
      stepShort1: 'ഗ്രൗണ്ട്',
      stepShort2: 'തീയതി',
      stepShort3: 'സമയം',
      stepShort4: 'വിവരങ്ങൾ',
      summaryTitle: 'ബുക്കിംഗ് സംഗ്രഹം',
      summaryGround: 'ഗ്രൗണ്ട്',
      summaryDate: 'തീയതി',
      summaryWindow: 'പാർക്കിംഗ് സമയം',
      summaryRate: 'ഒരു സ്ഥലത്തിന് നിരക്ക്',
      summaryCancelNote:
        'പാർക്കിംഗ് സമയം ആരംഭിക്കുന്നതിന് മുമ്പ് എപ്പോൾ വേണമെങ്കിലും സൗജന്യമായി റദ്ദാക്കാം.',
      step1: '1. പാർക്കിംഗ് ഗ്രൗണ്ട് തിരഞ്ഞെടുക്കുക',
      step2: '2. തീയതി തിരഞ്ഞെടുക്കുക',
      step3: '3. പാർക്കിംഗ് സമയം തിരഞ്ഞെടുക്കുക',
      step4: '4. തീർത്ഥാടകന്റെയും വാഹനത്തിന്റെയും വിവരങ്ങൾ',
      loadingGrounds: 'പാർക്കിംഗ് ഗ്രൗണ്ടുകൾ ലോഡ് ചെയ്യുന്നു...',
      noGrounds: 'നിലവിൽ പാർക്കിംഗ് ഗ്രൗണ്ടുകൾ ലഭ്യമല്ല.',
      loadingWindows: 'പാർക്കിംഗ് സമയങ്ങൾ ലോഡ് ചെയ്യുന്നു...',
      noWindows: 'തിരഞ്ഞെടുത്ത തീയതിയിൽ സമയങ്ങൾ ലഭ്യമല്ല.',
      availableOnlyFilter: 'ലഭ്യമായവ മാത്രം',
      windowsAvailableSummary: (available, total) =>
        `${total}-ൽ ${available} സ്ലോട്ടുകൾ ലഭ്യമാണ്`,
      noAvailableWindows:
        'ഈ തീയതിയിലെ എല്ലാ സ്ലോട്ടുകളും നിറഞ്ഞതോ ആരംഭിച്ചതോ ആണ്.',
      selectedBadge: 'തിരഞ്ഞെടുത്തു',
      totalCapacity: (count) => `ആകെ ശേഷി: ${count} സ്ഥലങ്ങൾ`,
      distanceFromTemple: (km) => `ക്ഷേത്രത്തിൽ നിന്ന് ${km} കി.മീ`,
      today: 'ഇന്ന്',
      startsAt: (time) => `ആരംഭ സമയം: ${time}`,
      spacesRemaining: (count) => `${count} സ്ഥലങ്ങൾ ബാക്കി`,
      feePerSpace: (fee) => `₹${fee} / സ്ഥലം`,
      status: {
        available: 'ലഭ്യമാണ്',
        full: 'നിറഞ്ഞു',
        started: 'ആരംഭിച്ചു',
        closed: 'അടച്ചു',
      },
      selectedSlotSummary: (groundName) => `തിരഞ്ഞെടുത്ത സ്ലോട്ട്: ${groundName}`,
      pilgrimName: 'തീർത്ഥാടകന്റെ പേര്',
      pilgrimNamePlaceholder: 'ഉദാ. അർജുൻ നായർ',
      phoneNumber: 'ഫോൺ നമ്പർ',
      phoneNumberPlaceholder: 'ഉദാ. 9876543210',
      vehicleCategory: 'വാഹന വിഭാഗം',
      spacesCount: 'സ്ഥലങ്ങളുടെ എണ്ണം',
      decreaseSpaces: 'സ്ഥലങ്ങളുടെ എണ്ണം കുറയ്ക്കുക',
      increaseSpaces: 'സ്ഥലങ്ങളുടെ എണ്ണം കൂട്ടുക',
      vehicleLegend: (count) => `വാഹന രജിസ്ട്രേഷൻ നമ്പറുകൾ (${count} സ്ഥലങ്ങൾ)`,
      vehicleRegLabel: (index) => `വാഹനം ${index} രജിസ്ട്രേഷൻ നമ്പർ`,
      vehicleRegPlaceholder: 'ഉദാ. KL-01-AB-1234',
      totalFee: 'ആകെ ഫീസ്:',
      confirmButton: 'പാർക്കിംഗ് ബുക്കിംഗ് സ്ഥിരീകരിക്കുക',
      payOnlineDemoButton: 'ഓൺലൈൻ പേയ്മെന്റ് (ഡെമോ UPI / കാർഡ്)',
      retryButton: 'വീണ്ടും ശ്രമിക്കുക',
      submittingButton: 'ബുക്കിംഗ് സ്ഥിരീകരിക്കുന്നു...',
      confirmationBadge: 'ബുക്കിംഗ് സ്ഥിരീകരിച്ചു',
      referenceLabel: (code) => `റഫറൻസ്: ${code}`,
      totalPaid: 'ആകെ തുക',
      parkingGround: 'പാർക്കിംഗ് ഗ്രൗണ്ട്',
      dateAndWindow: 'തീയതിയും സമയവും',
      pilgrimLabel: 'തീർത്ഥാടകൻ',
      spacesAndCategory: 'സ്ഥലങ്ങളും വാഹന വിഭാഗവും',
      registeredVehicles: 'രജിസ്റ്റർ ചെയ്ത വാഹനങ്ങൾ',
      updatedAvailability: 'പുതുക്കിയ ലഭ്യത:',
      arrivalInstructions:
        'പാർക്കിംഗ് സമയം ആരംഭിക്കുന്നതിന് 15 മിനിറ്റ് മുമ്പെങ്കിലും എത്തിച്ചേരുകയും വാഹന രജിസ്ട്രേഷൻ നമ്പർ കാണിക്കുകയും ചെയ്യുക.',
      printPass: 'പാസ് പ്രിന്റ് ചെയ്യുക',
      copyReference: 'റഫറൻസ് പകർത്തുക',
      copiedReference: 'പകർത്തി!',
      qrPassCaption: 'പാർക്കിംഗ് ഗേറ്റിൽ ഈ ക്യുആർ പാസ് കാണിക്കുക',
      paymentIdLabel: 'ഡെമോ പേയ്മെന്റ് ഐഡി',
      bookAnother: 'മറ്റൊരു സ്ലോട്ട് ബുക്ക് ചെയ്യുക',
      bookingConfirmedAnnouncement: (ref, ground) =>
        `ബുക്കിംഗ് സ്ഥിരീകരിച്ചു. റഫറൻസ് ${ref}, ${ground}.`,
      validation: {
        pilgrimName: 'പേര് കുറഞ്ഞത് 2 അക്ഷരങ്ങൾ ഉണ്ടായിരിക്കണം.',
        phoneNumber: 'സാധുവായ 10 മുതൽ 15 അക്ക ഫോൺ നമ്പർ നൽകുക.',
        spacesMin: 'സ്ഥലങ്ങളുടെ എണ്ണം കുറഞ്ഞത് 1 ആയിരിക്കണം.',
        insufficientCapacity: (remaining) =>
          `ഈ സമയത്ത് ${remaining} സ്ഥലങ്ങൾ മാത്രമേ ബാക്കിയുള്ളൂ.`,
        vehicleMin: (index) =>
          `വാഹനം ${index}-ന് സാധുവായ രജിസ്ട്രേഷൻ നമ്പർ നൽകുക (കുറഞ്ഞത് 4 അക്ഷരങ്ങൾ).`,
        vehicleUnique: (index) =>
          `വാഹനം ${index} രജിസ്ട്രേഷൻ നമ്പർ വ്യത്യസ്തമായിരിക്കണം.`,
      },
    },
    myBookings: {
      title: 'എന്റെ ബുക്കിംഗുകൾ',
      subtitle:
        'ഫോൺ നമ്പർ ഉപയോഗിച്ച് നിങ്ങളുടെ പാർക്കിംഗ് ബുക്കിംഗുകൾ തിരയുക. എല്ലാ സമയവും IST (Asia/Kolkata) പ്രകാരമാണ്.',
      phoneLabel: 'തീർത്ഥാടകന്റെ ഫോൺ നമ്പർ',
      phonePlaceholder: 'ഉദാ. 9876543210',
      searchButton: 'ബുക്കിംഗുകൾ തിരയുക',
      searchingButton: 'തിരയുന്നു...',
      searchingState: 'ബുക്കിംഗുകൾ തിരയുന്നു...',
      emptyResult: (phone) => `${phone} എന്ന നമ്പറിൽ ബുക്കിംഗുകൾ കണ്ടെത്തിയില്ല.`,
      emptyPrompt:
        'നിങ്ങളുടെ പാർക്കിംഗ് പാസുകൾ കാണുന്നതിനും കൈകാര്യം ചെയ്യുന്നതിനും ബുക്കിംഗ് സമയത്ത് നൽകിയ ഫോൺ നമ്പർ നൽകുക.',
      filterLabel: 'ബുക്കിംഗ് നില അനുസരിച്ച് ഫിൽട്ടർ ചെയ്യുക',
      filterAll: 'എല്ലാം',
      filterConfirmed: 'സ്ഥിരീകരിച്ചവ',
      filterCancelled: 'റദ്ദാക്കിയവ',
      invalidPhone: 'സാധുവായ 10 മുതൽ 15 അക്ക ഫോൺ നമ്പർ നൽകുക.',
      confirmedBadge: 'സ്ഥിരീകരിച്ചു',
      cancelledBadge: 'റദ്ദാക്കി',
      parkingGround: 'പാർക്കിംഗ് ഗ്രൗണ്ട്',
      dateAndStartTime: 'തീയതിയും ആരംഭ സമയവും (IST)',
      startsAt: (time) => `ആരംഭ സമയം: ${time}`,
      spacesAndFee: 'സ്ഥലങ്ങളും ഫീസും',
      vehicleNumbers: 'വാഹന നമ്പറുകൾ',
      cancelledOn: (date, time) => `റദ്ദാക്കിയത്: ${date}, ${time}`,
      cancelledDefault: 'ബുക്കിംഗ് റദ്ദാക്കി.',
      startedUnavailable:
        'റദ്ദാക്കൽ ലഭ്യമല്ല: ഈ പാർക്കിംഗ് സമയം ഇതിനകം ആരംഭിച്ചു.',
      eligibleNote: 'പാർക്കിംഗ് സമയം ആരംഭിക്കുന്നതിന് മുമ്പ് റദ്ദാക്കാവുന്നതാണ്.',
      cancelButton: 'ബുക്കിംഗ് റദ്ദാക്കുക',
      cancellingButton: 'റദ്ദാക്കുന്നു...',
      cancelDialogTitle: 'ബുക്കിംഗ് റദ്ദാക്കണോ?',
      cancelDialogMessage: (ref) =>
        `${ref} എന്ന ബുക്കിംഗ് റദ്ദാക്കണമെന്ന് ഉറപ്പാണോ? റിസർവ് ചെയ്ത പാർക്കിംഗ് സ്ഥലങ്ങൾ ഉടൻ ലഭ്യമാകും.`,
      cancelDialogKeep: 'ബുക്കിംഗ് നിലനിർത്തുക',
      cancelDialogConfirm: 'റദ്ദാക്കൽ സ്ഥിരീകരിക്കുക',
      cancelledAnnouncement: (ref) => `ബുക്കിംഗ് ${ref} റദ്ദാക്കി.`,
      foundAnnouncement: (count) => `${count} ബുക്കിംഗുകൾ കണ്ടെത്തി.`,
    },
    common: {
      tryAgain: 'വീണ്ടും ശ്രമിക്കുക',
      loading: 'ലോഡ് ചെയ്യുന്നു...',
    },
    notFound: {
      title: 'പേജ് കണ്ടെത്തിയില്ല',
      subtitle: 'നിങ്ങൾ ആവശ്യപ്പെട്ട പേജ് ഈ പോർട്ടലിൽ ലഭ്യമല്ല.',
      returnHome: 'ഹോം പേജിലേക്ക് മടങ്ങുക',
    },
    paymentModal: {
      title: 'ടിഡിബി ഡെമോ പേയ്മെന്റ് ഗേറ്റ്‌വേ',
      subtitle: '100% മോക്ക് ഡെമോ · യഥാർത്ഥ പണമോ വിവരങ്ങളോ ഉപയോഗിക്കുന്നില്ല',
      amountLabel: 'അടയ്ക്കേണ്ട തുക',
      methodsLabel: 'പേയ്മെന്റ് രീതി തിരഞ്ഞെടുക്കുക',
      upiTab: 'UPI',
      cardTab: 'കാർഡ്',
      netbankingTab: 'നെറ്റ്ബാങ്കിംഗ്',
      upiHint: 'ഉടൻ ഡെമോ UPI അംഗീകാരം (GPay / PhonePe / BHIM)',
      cardHint: 'ഡെമോ RuPay / Visa / Mastercard അംഗീകാരം',
      netbankingHint: 'ഡെമോ ബാങ്ക് ഗേറ്റ്‌വേ അംഗീകാരം',
      payButton: (amount) => `₹${amount} അടയ്ക്കുക (ഡെമോ)`,
      processing: 'ഡെമോ പേയ്മെന്റ് പ്രോസസ്സ് ചെയ്യുന്നു...',
      simulateFail: 'പരാജയം പരീക്ഷിക്കുക',
      cancel: 'റദ്ദാക്കുക',
      failedError: 'ഡെമോ പേയ്മെന്റ് പരാജയപ്പെട്ടു. ദയവായി വീണ്ടും ശ്രമിക്കുക.',
    },
  },
}
