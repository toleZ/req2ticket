/* Where the API lives. Change it here and nowhere else.

   __DEV__ comes with React Native: true in a Debug build, false in Release.
     Debug   (the simulator, with Metro)  → the local API, `dotnet run --project src/Web`. The
                                            simulator runs on this Mac, so localhost reaches it.
     Release (the iPhone)                 → the dev API in Azure. On the phone, localhost would be
                                            the phone itself, and iOS blocks plain http anyway. */
export const API_URL = __DEV__
  ? 'http://localhost:5080'
  : 'https://req2ticket-dev-dqgegcawczhahmd7.brazilsouth-01.azurewebsites.net';
