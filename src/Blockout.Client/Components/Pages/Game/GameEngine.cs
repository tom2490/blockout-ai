using Blockout.Client.Shared;

namespace Blockout.Client.Components.Pages.Game;

public class GameEngine
{
    private readonly GameState _state;

    public GameEngine(GameState state)
    {
        _state = state;
    }

    public bool CanMove(int dx, int dy, int dz)
    {
        return !IsCollision(_state.Position.x + dx, _state.Position.y + dy, _state.Position.z + dz);
    }

    public void Move(int dx, int dy, int dz)
    {
        if (CanMove(dx, dy, dz))
        {
            _state.Position = (_state.Position.x + dx, _state.Position.y + dy, _state.Position.z + dz);
        }
    }

    public void RotateX()
    {
        if (_state.CurrentBlock == null) return;
        var originalCells = new List<(int, int, int)>(_state.CurrentBlock.Cells);
        _state.CurrentBlock.RotateX();
        if (IsCollision(_state.Position.x, _state.Position.y, _state.Position.z))
        {
            _state.CurrentBlock.Cells = originalCells;
        }
    }

    public void RotateY()
    {
        if (_state.CurrentBlock == null) return;
        var originalCells = new List<(int, int, int)>(_state.CurrentBlock.Cells);
        _state.CurrentBlock.RotateY();
        if (IsCollision(_state.Position.x, _state.Position.y, _state.Position.z))
        {
            _state.CurrentBlock.Cells = originalCells;
        }
    }

    public void RotateZ()
    {
        if (_state.CurrentBlock == null) return;
        var originalCells = new List<(int, int, int)>(_state.CurrentBlock.Cells);
        _state.CurrentBlock.RotateZ();
        if (IsCollision(_state.Position.x, _state.Position.y, _state.Position.z))
        {
            _state.CurrentBlock.Cells = originalCells;
        }
    }

    public void Drop()
    {
        while (CanMove(0, 0, 1))
        {
            _state.Position = (_state.Position.x, _state.Position.y, _state.Position.z + 1);
        }
    }

    public void SpawnBlock()
    {
        _state.CurrentBlock = _state.NextBlock ?? Shape.Random();
        _state.NextBlock = Shape.Random();
        _state.Position = (2, 2, 0);
    }

    public void PlaceBlock()
    {
        if (_state.CurrentBlock?.Cells == null) return;

        foreach (var cell in _state.CurrentBlock.Cells)
        {
            int gx = _state.Position.x + cell.x;
            int gy = _state.Position.y + cell.y;
            int gz = _state.Position.z + cell.z;
            if (gx >= 0 && gx < GameState.Width && gy >= 0 && gy < GameState.Height && gz >= 0 && gz < GameState.Depth)
                _state.Grid[gx, gy, gz] = 1;
        }
    }

    public int ClearLines()
    {
        int linesCleared = 0;

        for (int z = GameState.Depth - 1; z >= 0; z--)
        {
            bool layerComplete = true;
            for (int x = 0; x < GameState.Width && layerComplete; x++)
            {
                for (int y = 0; y < GameState.Height && layerComplete; y++)
                {
                    if (_state.Grid[x, y, z] == 0)
                        layerComplete = false;
                }
            }

            if (layerComplete)
            {
                // Shift all layers above down by one
                for (int moveZ = z; moveZ > 0; moveZ--)
                {
                    for (int x = 0; x < GameState.Width; x++)
                    {
                        for (int y = 0; y < GameState.Height; y++)
                        {
                            _state.Grid[x, y, moveZ] = _state.Grid[x, y, moveZ - 1];
                        }
                    }
                }

                // Clear the top layer
                for (int x = 0; x < GameState.Width; x++)
                {
                    for (int y = 0; y < GameState.Height; y++)
                    {
                        _state.Grid[x, y, 0] = 0;
                    }
                }

                linesCleared++;
                z++; // Check the same z level again
            }
        }

        return linesCleared;
    }

    public bool IsGameOver()
    {
        // If no current block, can't be game over
        if (_state.CurrentBlock?.Cells == null) return false;
    
        // Check if the current block can fit at the spawn position or nearby positions
        for (int testZ = 0; testZ < 2; testZ++)
        {
            if (!IsCollision(2, 2, testZ))
                return false;
        }
        return true;
    }

    private bool IsCollision(int x, int y, int z)
    {
        if (_state.CurrentBlock?.Cells == null) return true;

        foreach (var cell in _state.CurrentBlock.Cells)
        {
            int gx = x + cell.x;
            int gy = y + cell.y;
            int gz = z + cell.z;

            if (gx < 0 || gx >= GameState.Width || gy < 0 || gy >= GameState.Height || gz < 0 || gz >= GameState.Depth)
                return true;

            if (gz >= 0 && gz < GameState.Depth && gx >= 0 && gx < GameState.Width && gy >= 0 && gy < GameState.Height && _state.Grid[gx, gy, gz] > 0)
                return true;
        }
        return false;
    }
}