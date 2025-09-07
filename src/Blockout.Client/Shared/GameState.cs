using Blockout.Client.Components.Pages.Game;

namespace Blockout.Client.Shared;

public class GameState
{
    public const int Width = 5;
    public const int Height = 5; 
    public const int Depth = 20;

    public int[,,] Grid { get; set; } = new int[Width, Height, Depth];
    public int Score { get; set; } = 0;
    public int LinesCleared { get; set; } = 0;
    public int BlocksPlaced { get; set; } = 0;
    public bool IsRunning { get; set; } = false;
    
    public Shape CurrentBlock { get; set; }
    public Shape NextBlock { get; set; }
    public (int x, int y, int z) Position { get; set; } = (2, 2, 0);

    public void Reset()
    {
        for (int x = 0; x < Width; x++)
            for (int y = 0; y < Height; y++)
                for (int z = 0; z < Depth; z++)
                    Grid[x, y, z] = 0;

        Score = 0;
        LinesCleared = 0;
        BlocksPlaced = 0;
        IsRunning = true;
        Position = (2, 2, 0);
    }
}