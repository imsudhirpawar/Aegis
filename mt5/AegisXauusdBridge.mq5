// Attach this Expert Advisor to your demo-account XAUUSD chart.
// It is read-only: it sends quotes to the Aegis bridge and never places trades.
#property strict
#property version   "0.1"
#property description "Aegis read-only XAUUSD quote bridge"

input string BridgeUrl = "http://127.0.0.1:8787/ingest/mt5/tick";
input int MinUpdateMs = 150;

ulong lastSentAt = 0;

int OnInit()
{
   if(StringFind(_Symbol, "XAUUSD") < 0)
   {
      Print("Aegis bridge only supports an XAUUSD symbol. Current symbol: ", _Symbol);
      return(INIT_FAILED);
   }
   Print("Aegis XAUUSD bridge active for ", _Symbol);
   return(INIT_SUCCEEDED);
}

void OnTick()
{
   const ulong now = GetTickCount();
   if(now - lastSentAt < (ulong)MinUpdateMs)
      return;

   MqlTick tick;
   if(!SymbolInfoTick(_Symbol, tick))
      return;

   const string payload = StringFormat(
      "{\"symbol\":\"%s\",\"time\":\"%s\",\"bid\":%.5f,\"ask\":%.5f,\"last\":%.5f,\"volume\":%.0f}",
      _Symbol,
      TimeToString(tick.time, TIME_DATE | TIME_SECONDS),
      tick.bid,
      tick.ask,
      tick.last,
      tick.volume_real
   );

   char requestBody[];
   StringToCharArray(payload, requestBody, 0, WHOLE_ARRAY, CP_UTF8);
   char responseBody[];
   string responseHeaders;
   const string requestHeaders = "Content-Type: application/json\r\n";
   const int status = WebRequest("POST", BridgeUrl, requestHeaders, 2000, requestBody, responseBody, responseHeaders);

   if(status == -1)
   {
      const int error = GetLastError();
      if(error != 4060)
         Print("Aegis bridge request failed. Error: ", error);
      return;
   }

   if(status >= 200 && status < 300)
      lastSentAt = now;
   else
      Print("Aegis bridge returned HTTP status ", status);
}
