using Blockout.Client.Shared;

namespace Blockout.Client.Components.Pages.Game;

public static class RenderHelper
{
    public static int[] CreateFlatArray(GameState state)
    {
        var copy = (int[,,])state.Grid.Clone();
        
        // Add current falling block
        if (state.CurrentBlock?.Cells != null)
        {
            foreach (var cell in state.CurrentBlock.Cells)
            {
                int gx = state.Position.x + cell.x;
                int gy = state.Position.y + cell.y;
                int gz = state.Position.z + cell.z;
                if (gx >= 0 && gx < GameState.Width && gy >= 0 && gy < GameState.Height && gz >= 0 && gz < GameState.Depth)
                    copy[gx, gy, gz] = 2; // 2 = falling block
            }
        }

        var flatArray = new int[GameState.Width * GameState.Height * GameState.Depth];
        for (int x = 0; x < GameState.Width; x++)
        {
            for (int y = 0; y < GameState.Height; y++)
            {
                for (int z = 0; z < GameState.Depth; z++)
                {
                    flatArray[x * GameState.Height * GameState.Depth + y * GameState.Depth + z] = copy[x, y, z];
                }
            }
        }

        return flatArray;
    }
}