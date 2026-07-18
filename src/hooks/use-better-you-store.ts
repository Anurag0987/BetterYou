"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BetterYouState,
  InterventionRecord,
  clearState,
  defaultState,
  loadState,
  saveState
} from "@/lib/app-state";
import { applyDailyRivalProgress, buildMetrics, buildProjection } from "@/lib/calculations";
import { Profile } from "@/lib/domain";

export function useBetterYouStore() {
  const [state, setState] = useState<BetterYouState>(defaultState);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const advanced = applyDailyRivalProgress(loadState());
    setState(advanced);
    saveState(advanced);
    setLoaded(true);
  }, []);

  const persist = useCallback((next: BetterYouState) => {
    setState(next);
    saveState(next);
  }, []);

  const saveProfile = useCallback(
    (profile: Profile) => {
      persist({ ...state, profile });
    },
    [persist, state]
  );

  const addRecord = useCallback(
    (record: InterventionRecord) => {
      persist({ ...state, interventions: [...state.interventions, record] });
    },
    [persist, state]
  );

  const saveInsights = useCallback(
    (insights: BetterYouState["insightsCache"]) => {
      persist({ ...state, insightsCache: insights });
    },
    [persist, state]
  );

  const reset = useCallback(() => {
    clearState();
    setState(defaultState);
  }, []);

  const metrics = useMemo(() => buildMetrics(state), [state]);
  const projection = useMemo(() => buildProjection(state), [state]);

  return {
    state,
    loaded,
    metrics,
    projection,
    saveProfile,
    addRecord,
    saveInsights,
    reset
  };
}
