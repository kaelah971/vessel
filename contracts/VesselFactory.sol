// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "./Vessel.sol";

/// @title VesselFactory
/// @notice Deploys one Vessel per workspace and keeps a registry keyed by owner.
///         The caller becomes the owner of the new Vessel; the agent and token are
///         fixed at factory deploy time.
contract VesselFactory {
    error ZeroAddress();
    error EmptyName();
    error NameTooLong();
    error SeatMismatch();
    error TooManySeats();

    struct Seat {
        uint8 id;
        string name;
        string role;
    }

    struct Workspace {
        address owner;
        address vault;
        string name;
        uint64 createdAt;
        Seat[] seats;
    }

    address public immutable token;
    address public immutable agent;
    uint256 public workspaceCount;

    mapping(bytes32 => Workspace) private _workspaces;
    mapping(address => bytes32[]) private _owned;

    event WorkspaceCreated(
        bytes32 indexed id,
        address indexed owner,
        address indexed vault,
        string name
    );

    constructor(address token_, address agent_) {
        if (token_ == address(0) || agent_ == address(0)) revert ZeroAddress();
        token = token_;
        agent = agent_;
    }

    /// @notice Create a Vessel owned by msg.sender and register it against their wallet.
    function createWorkspace(
        string calldata name,
        uint8[] calldata seatIds,
        string[] calldata seatNames,
        string[] calldata seatRoles
    ) external returns (bytes32 id, address vault) {
        if (bytes(name).length == 0) revert EmptyName();
        if (bytes(name).length > 64) revert NameTooLong();
        if (seatIds.length != seatNames.length || seatIds.length != seatRoles.length) revert SeatMismatch();
        if (seatIds.length > 4) revert TooManySeats();

        Vessel vessel = new Vessel(token, agent, msg.sender);
        vault = address(vessel);

        id = keccak256(abi.encode(msg.sender, workspaceCount, block.timestamp, name));
        Workspace storage workspace = _workspaces[id];
        workspace.owner = msg.sender;
        workspace.vault = vault;
        workspace.name = name;
        workspace.createdAt = uint64(block.timestamp);

        for (uint256 i = 0; i < seatIds.length; i++) {
            if (bytes(seatNames[i]).length > 64 || bytes(seatRoles[i]).length > 32) revert NameTooLong();
            workspace.seats.push(Seat({ id: seatIds[i], name: seatNames[i], role: seatRoles[i] }));
        }

        _owned[msg.sender].push(id);
        workspaceCount += 1;
        emit WorkspaceCreated(id, msg.sender, vault, name);
    }

    function workspaceCountOf(address owner) external view returns (uint256) {
        return _owned[owner].length;
    }

    function workspaceIdAt(address owner, uint256 index) external view returns (bytes32) {
        return _owned[owner][index];
    }

    function workspacesOf(address owner) external view returns (bytes32[] memory) {
        return _owned[owner];
    }

    function getWorkspace(bytes32 id)
        external
        view
        returns (
            address owner,
            address vault,
            string memory name,
            uint64 createdAt,
            Seat[] memory seats
        )
    {
        Workspace storage workspace = _workspaces[id];
        return (workspace.owner, workspace.vault, workspace.name, workspace.createdAt, workspace.seats);
    }

    function seatCount(bytes32 id) external view returns (uint256) {
        return _workspaces[id].seats.length;
    }

    function seatAt(bytes32 id, uint256 index) external view returns (Seat memory) {
        return _workspaces[id].seats[index];
    }
}
