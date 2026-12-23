'use strict';
// The name players see ("UPDATE 4.0"): change it here for every new update. The game, the Android app and the release
// page all read it from this line.
const GAME_VERSION = '4.2';
// The hidden number that says which copy is newer. CI writes the real one here when it builds the apps
// (.github/workflows/build-apps.yml); 0 means a local copy, which never asks to update.
const GAME_BUILD = 0;
