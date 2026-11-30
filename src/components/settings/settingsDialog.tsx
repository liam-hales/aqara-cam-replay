'use client';

import { FunctionComponent, ReactElement } from 'react';
import { CloseButton, Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { X } from 'lucide-react';
import { IconButton, LinkButton, RunButton, SegmentedControl, SettingRow, SettingsSection, ThemeToggle, ToggleSwitch } from '../';
import { SegmentedOption } from '../common/segmentedControl';
import { usePlayer } from '../../hooks';
import { formatTime } from '../../helpers';
import { BaseProps, Interval, Speed } from '../../types';
import { intervals, speeds } from '../../constants';

/**
 * The `SettingsDialog` component props
 */
interface Props extends BaseProps<HTMLDivElement> {
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

/**
 * Defines the options used to pick
 * how often a cron job runs
 */
const intervalOptions: SegmentedOption<Interval>[] = intervals.map((interval) => {
  return {
    value: interval,
    label: (interval < 60) ? `${interval}m` : `${interval / 60}h`,
    title: (interval === 1) ? 'Every minute' : (interval < 60) ? `Every ${interval} minutes` : 'Every hour',
  };
});

/**
 * Defines the options used to pick
 * the default playback speed
 */
const speedOptions: SegmentedOption<Speed>[] = speeds.map((speed) => {
  return {
    value: speed,
    label: `${speed}x`,
    title: `${speed}x speed`,
  };
});

/**
 * Used to get the text shown under the run now settings,
 * which is the time the cron job last finished
 *
 * @param isRunning Whether the job is running
 * @param prefix The text shown before the time, such as `Last scanned`
 * @param finishDate The ISO 8601 date the job last finished
 * @returns The last run text
 */
const getLastRunText = (isRunning: boolean, prefix: string, finishDate?: string): string => {
  if (isRunning === true) {
    return 'Running now';
  }

  if (finishDate == null) {
    return 'Not run yet';
  }

  const date = new Date(finishDate);
  const seconds = (date.getHours() * 3600) + (date.getMinutes() * 60) + date.getSeconds();

  return `${prefix} at ${formatTime(seconds, false)}`;
};

/**
 * Used to render the settings dialog, the appearance and playback settings
 * are saved in this browser, and the footage scan and thumbnail settings are
 * saved on the server and shared by every device.
 *
 * Headless UI handles the focus trap, closing the dialog when clicking
 * outside of it or pressing the escape key, and the open and close transitions
 *
 * @param props The component props
 * @returns The `SettingsDialog` component
 */
const SettingsDialog: FunctionComponent<Props> = ({ ref, isOpen, onClose }): ReactElement<Props> => {
  const {
    status,
    settings,
    preferences,
    updateSettings,
    updatePreferences,
    scanNow,
    generateThumbnailsNow,
  } = usePlayer();

  return (
    <Dialog
      ref={ref}
      className="relative z-50"
      open={isOpen}
      onClose={onClose}
    >
      <DialogBackdrop
        className="fixed inset-0 bg-black/40 transition-opacity duration-200 ease-out data-closed:opacity-0"
        transition={true}
      />
      {/* The panel fills the height of the screen, less the padding, and only the settings scroll so the title stays in view */}
      <div className="fixed inset-0 w-screen flex flex-row justify-center px-6 py-12">
        <DialogPanel
          className="w-full max-w-2xl h-full flex flex-col bg-base border border-solid border-outline rounded-2xl shadow-xl overflow-hidden transition duration-200 ease-out data-closed:scale-95 data-closed:opacity-0"
          transition={true}
        >
          <div className="shrink-0 flex flex-row items-center justify-between gap-x-3 border-b border-solid border-outline py-3 pl-6 pr-3">
            <DialogTitle className="text-content-primary text-lg">
              Settings
            </DialogTitle>
            <CloseButton
              as={IconButton}
              label="Close settings"
            >
              <X size={16} />
            </CloseButton>
          </div>
          <div className="flex-1 min-h-0 flex flex-col divide-y divide-solid divide-outline overflow-y-auto overscroll-contain px-6 pb-2">
            <SettingsSection title="General">
              <SettingRow
                label="Appearance"
                description="Change the app appearance"
              >
                <ThemeToggle />
              </SettingRow>
              <SettingRow
                label="Docs"
                description="The main documentation for the app"
              >
                <LinkButton
                  href="https://github.com/liam-hales/aqara-cam-replay/blob/main/README.md"
                  label="Open docs"
                />
              </SettingRow>
            </SettingsSection>
            <SettingsSection title="Playback">
              <SettingRow
                label="Default speed"
                description="The speed used each time the app is opened"
              >
                <SegmentedControl
                  options={speedOptions}
                  value={preferences.speed}
                  onChange={(speed) => updatePreferences({
                    speed: speed,
                  })}
                />
              </SettingRow>
              <SettingRow
                label="Start muted"
                description="Mute the audio each time the app is opened"
              >
                <ToggleSwitch
                  isChecked={preferences.isMuted}
                  onChange={(isMuted) => updatePreferences({
                    isMuted: isMuted,
                  })}
                />
              </SettingRow>
            </SettingsSection>
            <SettingsSection title="Footage Scan">
              <SettingRow
                label="Scan interval"
                description="How often the NAS is checked for new footage"
              >
                <SegmentedControl
                  options={intervalOptions}
                  value={settings.scanInterval}
                  onChange={(scanInterval) => updateSettings({
                    scanInterval: scanInterval,
                  })}
                />
              </SettingRow>
              <SettingRow
                label="Scan now"
                description={getLastRunText(status.scan.isRunning, 'Last scanned', status.scan.lastRun?.finishDate)}
              >
                <RunButton
                  label="Scan now"
                  isRunning={status.scan.isRunning}
                  onClick={() => void scanNow()}
                />
              </SettingRow>
            </SettingsSection>
            <SettingsSection title="Thumbnails">
              <SettingRow
                label="Generate thumbnails"
                description="Previews shown when hovering the timeline"
              >
                <ToggleSwitch
                  isChecked={settings.isThumbnailsEnabled}
                  onChange={(isThumbnailsEnabled) => updateSettings({
                    isThumbnailsEnabled: isThumbnailsEnabled,
                  })}
                />
              </SettingRow>
              <SettingRow
                label="Generate interval"
                description="How often the thumbnails are generated"
                isDisabled={settings.isThumbnailsEnabled === false}
              >
                <SegmentedControl
                  options={intervalOptions}
                  value={settings.thumbnailInterval}
                  isDisabled={settings.isThumbnailsEnabled === false}
                  onChange={(thumbnailInterval) => updateSettings({
                    thumbnailInterval: thumbnailInterval,
                  })}
                />
              </SettingRow>
              <SettingRow
                label="Generate now"
                description={getLastRunText(status.thumbnails.isRunning, 'Last generated', status.thumbnails.lastRun?.finishDate)}
                isDisabled={settings.isThumbnailsEnabled === false}
              >
                <RunButton
                  label="Generate now"
                  isRunning={status.thumbnails.isRunning}
                  isDisabled={settings.isThumbnailsEnabled === false}
                  onClick={() => void generateThumbnailsNow()}
                />
              </SettingRow>
            </SettingsSection>
            <SettingsSection title="Developer">
              <SettingRow
                label="API docs"
                description="The docs for the API allowing you to interact over HTTP requests"
              >
                <LinkButton
                  href="/api/docs"
                  label="Open API docs"
                />
              </SettingRow>
              <SettingRow
                label="GitHub"
                description="View the app source code on GitHub"
              >
                <LinkButton
                  href="https://github.com/liam-hales/aqara-cam-replay"
                  label="Open GitHub"
                />
              </SettingRow>
            </SettingsSection>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
};

export default SettingsDialog;
