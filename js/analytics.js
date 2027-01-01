/* PostHog page analytics for mananpatel.info.
   Records page views, time on page, referrer and clicks. It does not record
   screens, typed text or the wording of what was clicked.
   Load it once per page, before </head>:
     <script src="/js/analytics.js" defer></script>

   To leave your own visits out, open https://mananpatel.info/?track=off once in
   each browser you use. ?track=on counts that browser again. */
(function () {
    // Public, write-only project token. It is meant to be visible in the page.
    var TOKEN = 'phc_iXbYKA7uIPocKnDOVNyl7HWpxgvGRm5obi80BINIJMC';
    var HOSTS = ['mananpatel.info', 'www.mananpatel.info'];
    var OFF_KEY = 'analytics-off';

    if (HOSTS.indexOf(location.hostname) === -1) return; // local copies and previews
    if (window.top !== window.self) return; // a page embedded in a post is not a visit

    try {
        var track = new URLSearchParams(location.search).get('track');
        if (track === 'off') localStorage.setItem(OFF_KEY, '1');
        if (track === 'on') localStorage.removeItem(OFF_KEY);
        if (localStorage.getItem(OFF_KEY)) return;
    } catch (e) { /* storage blocked: count the visit */ }

    /* The homepage swaps whole sections in place (/#travel, /#writing). Each of those
       is a page to a visitor, so it gets a name of its own. Other # links only
       scroll, and count as the page they are on. */
    function pageName() {
        var path = location.pathname.replace(/index\.html$/, '');
        if (path !== '/') return path;
        var id = location.hash.slice(1);
        var view = id && id !== 'start' && document.getElementById(id);
        return view && view.classList.contains('page-view') ? '/#' + id : '/';
    }

    // PostHog's loader, from https://posthog.com/docs/web-analytics/installation/html-snippet
    // One change: it loads our own copy of the library (posthog-js 1.469.0, dist/array.js from
    // npm), because content blockers often refuse PostHog's hosted copy and then nothing is counted.
    !function(t,e){var o,n,p,r;e.__SV||(window.posthog && window.posthog.__loaded)||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}p||((p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src="/js/posthog-1.469.0.js",p.onerror=function(){p=null},(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r));var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],Object.defineProperty(u,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e}}),Object.defineProperty(u.people,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+".people (stub)"}}),o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagResult isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);

    var current = pageName();
    window.posthog.init(TOKEN, {
        api_host: 'https://us.i.posthog.com',
        defaults: '2026-08-30',
        disable_session_recording: true,
        disable_surveys: true,
        mask_all_text: true,
        disable_beacon: true, // blockers drop beacons, and page exits (time on page) with them
        loaded: function (ph) {
            // PostHog's settings move later events to /i/v0/e/, which content blockers refuse,
            // losing page leaves and time on page. Stay on the library's own default.
            Object.defineProperty(ph, 'analyticsDefaultEndpoint', { get: function () { return '/e/'; }, set: function () {} });
        },
        before_send: function (event) {
            // A page leave belongs to the page that was open, so read the saved name.
            if (event && event.properties) event.properties.page = current;
            return event;
        }
    });

    window.addEventListener('hashchange', function () {
        var next = pageName();
        if (next === current) return;
        current = next;
        window.posthog.capture('$pageview');
    });
})();
