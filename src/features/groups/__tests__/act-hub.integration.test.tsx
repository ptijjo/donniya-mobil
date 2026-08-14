import { ActHubScreen } from '@/features/groups/screens/ActHubScreen';
import { renderWithProviders } from '@/test/render';

describe('ActHubScreen', () => {
  it('propose Groupes et Projets', async () => {
    const screen = renderWithProviders(<ActHubScreen />);
    expect(screen.getByLabelText('Donniya')).toBeTruthy();
    expect(await screen.findByTestId('hub-groups')).toBeTruthy();
    expect(screen.getByTestId('hub-projects')).toBeTruthy();
    expect(screen.getByText('Débats')).toBeTruthy();
  });
});
